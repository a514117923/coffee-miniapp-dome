import { View, Text } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { createOrder, createPayment, balancePay, getWallet, getMyCoupons } from '../../services/api';
import { useAppStore } from '../../store';
import './index.scss';

const DELIVERY_FEE = 5;
const MIN_PAY_AMOUNT = 0.01;

const PAYMENT_METHODS = [
  { key: 'WECHAT', label: '微信支付', icon: '💚' },
  { key: 'ALIPAY', label: '支付宝', icon: '🔵' },
  { key: 'BALANCE', label: '余额支付', icon: '💰' },
];

/** 后端数字类型 → 前端字符串类型 */
const COUPON_TYPE_NUM_MAP: Record<number, string> = {
  1: 'FIXED',
  2: 'PERCENT',
  3: 'FREE_DELIVERY',
};

/** 优惠券类型展示名称 */
const COUPON_TYPE_LABEL: Record<string, string> = {
  FIXED: '满减券',
  PERCENT: '折扣券',
  FREE_DELIVERY: '免配送费',
};

export default function OrderConfirm() {
  const { cartItems, cartStoreId, cartStoreName, deliveryType, clearCart, getCartTotal } = useAppStore();
  const [paymentMethod, setPaymentMethod] = useState('WECHAT');
  const [remark, setRemark] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<any>(null);
  const [walletBalance, setWalletBalance] = useState(0);

  // 优惠券状态
  const [couponList, setCouponList] = useState<any[]>([]);
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
  const [showCouponPopup, setShowCouponPopup] = useState(false);

  const deliveryFee = deliveryType === 'DELIVERY' ? DELIVERY_FEE : 0;
  const cartTotal = getCartTotal();

  /**
   * 将后端 userCoupon 嵌套结构映射为前端统一格式
   * 后端返回: { id, couponId, status, coupon: { id, name, type(number), threshold, discountValue, endTime } }
   * 映射为:   { id, couponId, name, type(string), value, minAmount, endTime }
   */
  const mapCouponItem = (item: any) => {
    const coupon = item.coupon || item;
    const rawType = coupon.type;
    const typeStr = typeof rawType === 'number' ? (COUPON_TYPE_NUM_MAP[rawType] || 'FIXED') : (rawType || 'FIXED');
    return {
      id: item.id,                       // userCoupon 记录 id
      couponId: item.couponId || coupon.id, // 优惠券模板 id，提交订单用
      name: coupon.name || '优惠券',
      type: typeStr,
      value: Number(coupon.discountValue || coupon.value || 0),
      minAmount: Number(coupon.threshold || coupon.minAmount || 0),
      endTime: coupon.endTime || coupon.expireTime || '',
    };
  };

  /** 计算优惠券减免金额（参数 coupon 已是映射后的统一格式） */
  const calculateCouponDiscount = (coupon: any): number => {
    if (!coupon) return 0;
    const couponType = coupon.type;
    if (couponType === 'FIXED') {
      return Number(coupon.value || 0);
    }
    if (couponType === 'PERCENT') {
      // 折扣券: value 是折扣系数（如 0.8 表示 8 折），减免 = 总价 * (1 - value)
      const discountRate = Number(coupon.value || 1);
      // 如果 value > 1 则视为百分比格式（如 80 表示 8 折），兼容两种格式
      if (discountRate > 1) {
        return (cartTotal + deliveryFee) * (1 - discountRate / 100);
      }
      return (cartTotal + deliveryFee) * (1 - discountRate);
    }
    if (couponType === 'FREE_DELIVERY') {
      return deliveryFee;
    }
    return 0;
  };

  const couponDiscount = selectedCoupon ? calculateCouponDiscount(selectedCoupon) : 0;
  const totalAmount = Math.max(cartTotal + deliveryFee - couponDiscount, MIN_PAY_AMOUNT);

  useDidShow(() => {
    // 读取选中的地址（不删除存储，防止用户返回后地址丢失）
    const addr = Taro.getStorageSync('selectedAddress');
    if (addr) {
      setSelectedAddress(addr);
    }
    // 查询钱包余额
    loadWallet();
    // 加载可用优惠券
    loadCoupons();
  });

  const loadWallet = async () => {
    try {
      const data: any = await getWallet();
      setWalletBalance(Number(data?.balance ?? 0));
    } catch (e) {
      // 忽略查询失败
    }
  };

  /** 加载用户可用优惠券 */
  const loadCoupons = async () => {
    try {
      const data: any = await getMyCoupons('AVAILABLE');
      const rawList = Array.isArray(data) ? data : (data?.list || []);
      const mapped = rawList.map(mapCouponItem);
      setCouponList(mapped);
    } catch (e) {
      console.error('加载优惠券失败', e);
    }
  };

  /** 选择优惠券 */
  const handleSelectCoupon = (coupon: any) => {
    setSelectedCoupon(coupon);
    setShowCouponPopup(false);
  };

  /** 不使用优惠券 */
  const handleCancelCoupon = () => {
    setSelectedCoupon(null);
    setShowCouponPopup(false);
  };

  const handleSubmit = async () => {
    if (cartItems.length === 0) {
      Taro.showToast({ title: '购物车为空', icon: 'none' });
      return;
    }
    if (!cartStoreId) {
      Taro.showToast({ title: '请先选择门店', icon: 'none' });
      return;
    }
    if (deliveryType === 'DELIVERY' && !selectedAddress) {
      Taro.showToast({ title: '请选择配送地址', icon: 'none' });
      return;
    }

    // 余额支付前检查余额
    if (paymentMethod === 'BALANCE' && walletBalance < totalAmount) {
      Taro.showModal({
        title: '余额不足',
        content: '余额不足，请先充值',
        confirmText: '去充值',
        success: (res) => {
          if (res.confirm) {
            Taro.navigateTo({ url: '/pages/recharge/index' });
          }
        },
      });
      return;
    }

    setSubmitting(true);
    try {
      // orderType: 1=自提(PICKUP), 2=配送(DELIVERY)
      const orderType = deliveryType === 'DELIVERY' ? 2 : 1;
      const orderData: any = {
        storeId: cartStoreId,
        orderType,
        items: cartItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          specs: (item.specs || []).map((s: any) => ({
            specId: String(s.specId),
            optionId: String(s.optionId),
          })),
        })),
        remark: remark || undefined,
        couponId: selectedCoupon ? selectedCoupon.id : undefined,
      };
      if (deliveryType === 'DELIVERY' && selectedAddress) {
        orderData.addressId = selectedAddress.id;
      }

      const order: any = await createOrder(orderData);
      const orderId = order.orderId || order.id;

      // 发起支付
      if (paymentMethod === 'BALANCE') {
        await balancePay({ orderId });
      } else {
        await createPayment({ orderId, paymentMethod });
      }

      // 下单成功后清除已使用的地址和购物车
      Taro.removeStorageSync('selectedAddress');
      clearCart();

      Taro.showToast({ title: '下单成功', icon: 'success' });
      setTimeout(() => {
        // 跳转支付结果页，使用 redirectTo 替换历史记录
        const orderNo = order.orderNo || '';
        const pickupCode = order.pickupCode || '';
        const payAmountStr = totalAmount.toFixed(2);
        Taro.redirectTo({
          url: `/pages/pay-result/index?orderId=${orderId}&orderNo=${orderNo}&pickupCode=${pickupCode}&payAmount=${payAmountStr}`,
        });
      }, 1500);
    } catch (e: any) {
      Taro.showToast({ title: e.message || '下单失败', icon: 'none' });
    }
    setSubmitting(false);
  };

  return (
    <View className='order-confirm-page'>
      {/* 配送信息 */}
      <View className='section delivery-section'>
        <View className='section-title'>
          <Text>{deliveryType === 'PICKUP' ? '🏠 自提信息' : '🛵 配送信息'}</Text>
        </View>
        {deliveryType === 'PICKUP' ? (
          <View className='delivery-info'>
            <Text className='store-name'>{cartStoreName || '默认门店'}</Text>
            <Text className='pickup-tip'>请到门店取餐</Text>
          </View>
        ) : (
          <View
            className='delivery-info'
            onClick={() => Taro.navigateTo({ url: '/pages/address/index?select=1' })}
          >
            {selectedAddress ? (
              <>
                <Text className='address-contact'>
                  {selectedAddress.name} {selectedAddress.phone}
                </Text>
                <Text className='address-text'>
                  {selectedAddress.province}{selectedAddress.city}{selectedAddress.district}{selectedAddress.detail}
                </Text>
              </>
            ) : (
              <Text className='address-text'>请选择配送地址</Text>
            )}
            <Text className='delivery-fee'>配送费：¥{deliveryFee.toFixed(2)}</Text>
          </View>
        )}
      </View>

      {/* 商品清单 */}
      <View className='section goods-section'>
        <View className='section-title'><Text>📋 商品清单</Text></View>
        {cartItems.map((item, i) => (
          <View className='goods-item' key={i}>
            <View className='goods-info'>
              <Text className='goods-name'>{item.productName}</Text>
              {item.specs && item.specs.length > 0 && (
                <Text className='goods-specs'>{item.specs.map((s: any) => s.name).join('/')}</Text>
              )}
            </View>
            <Text className='goods-qty'>x{item.quantity}</Text>
            <Text className='goods-price'>¥{(item.unitPrice * item.quantity).toFixed(2)}</Text>
          </View>
        ))}
      </View>

      {/* 备注 */}
      <View className='section remark-section'>
        <View className='section-title'><Text>📝 备注</Text></View>
        <View className='remark-input' onClick={() => {
          Taro.showModal({
            title: '添加备注',
            editable: true,
            placeholderText: '如：少冰、半糖',
            success: (res) => {
              if (res.confirm && res.content) setRemark(res.content);
            },
          });
        }}>
          <Text className={remark ? 'remark-text' : 'remark-placeholder'}>
            {remark || '点击添加备注（如：少冰、半糖）'}
          </Text>
        </View>
      </View>

      {/* 支付方式 */}
      <View className='section payment-section'>
        <View className='section-title'><Text>💳 支付方式</Text></View>
        {PAYMENT_METHODS.map(method => (
          <View
            key={method.key}
            className={`payment-item ${paymentMethod === method.key ? 'active' : ''}`}
            onClick={() => setPaymentMethod(method.key)}
          >
            <Text className='payment-icon'>{method.icon}</Text>
            <Text className='payment-label'>{method.label}</Text>
            {method.key === 'BALANCE' && (
              <Text className='payment-balance'>余额: ¥{walletBalance.toFixed(2)}</Text>
            )}
            <View className={`payment-radio ${paymentMethod === method.key ? 'checked' : ''}`} />
          </View>
        ))}
      </View>

      {/* 优惠券 */}
      <View className='section coupon-section' onClick={() => setShowCouponPopup(true)}>
        <Text className='coupon-label'>优惠券</Text>
        {selectedCoupon ? (
          <View className='coupon-selected'>
            <Text className='coupon-name'>{selectedCoupon.name || '优惠券'}</Text>
            <Text className='coupon-discount'>-¥{couponDiscount.toFixed(2)}</Text>
          </View>
        ) : (
          <Text className='coupon-placeholder'>
            {couponList.length > 0 ? `${couponList.length}张可用` : '暂无可用优惠券'}
          </Text>
        )}
        <Text className='coupon-arrow'>›</Text>
      </View>

      {/* 价格汇总 */}
      <View className='section price-summary'>
        <View className='price-row'>
          <Text>商品金额</Text>
          <Text>¥{cartTotal.toFixed(2)}</Text>
        </View>
        {deliveryFee > 0 && (
          <View className='price-row'>
            <Text>配送费</Text>
            <Text>¥{deliveryFee.toFixed(2)}</Text>
          </View>
        )}
        {couponDiscount > 0 && (
          <View className='price-row discount'>
            <Text>优惠券减免</Text>
            <Text className='discount-value'>-¥{couponDiscount.toFixed(2)}</Text>
          </View>
        )}
        <View className='price-row total'>
          <Text>合计</Text>
          <Text className='total-price'>¥{totalAmount.toFixed(2)}</Text>
        </View>
      </View>

      {/* 底部提交 */}
      <View className='submit-bar'>
        <View className='submit-total'>
          <Text className='submit-label'>实付：</Text>
          <Text className='submit-price'>¥{totalAmount.toFixed(2)}</Text>
        </View>
        <View className={`submit-btn ${submitting ? 'disabled' : ''}`} onClick={submitting ? undefined : handleSubmit}>
          <Text className='submit-btn-text'>{submitting ? '提交中...' : '提交订单'}</Text>
        </View>
      </View>

      {/* 优惠券选择弹窗 */}
      {showCouponPopup && (
        <View className='coupon-overlay' onClick={() => setShowCouponPopup(false)}>
          <View className='coupon-popup' onClick={(e) => e.stopPropagation()}>
            <View className='coupon-popup-header'>
              <Text className='coupon-popup-title'>选择优惠券</Text>
              <Text className='coupon-popup-close' onClick={() => setShowCouponPopup(false)}>✕</Text>
            </View>
            <View className='coupon-popup-body'>
              {/* 不使用优惠券选项 */}
              <View
                className={`coupon-item no-coupon ${!selectedCoupon ? 'active' : ''}`}
                onClick={handleCancelCoupon}
              >
                <Text className='coupon-item-name'>不使用优惠券</Text>
                {!selectedCoupon && <Text className='coupon-item-check'>✓</Text>}
              </View>
              {/* 优惠券列表（已通过 mapCouponItem 映射为统一格式） */}
              {couponList.map((coupon: any) => {
                const isSelected = selectedCoupon && selectedCoupon.couponId === coupon.couponId;
                const couponType = coupon.type; // 'FIXED' | 'PERCENT' | 'FREE_DELIVERY'
                return (
                  <View
                    className={`coupon-item ${isSelected ? 'active' : ''}`}
                    key={coupon.couponId}
                    onClick={() => handleSelectCoupon(coupon)}
                  >
                    <View className='coupon-item-left'>
                      <Text className='coupon-item-value'>
                        {couponType === 'FIXED'
                          ? `¥${coupon.value}`
                          : couponType === 'PERCENT'
                            ? `${coupon.value}折`
                            : '免配送费'}
                      </Text>
                      <View className='coupon-item-info'>
                        <Text className='coupon-item-name'>{coupon.name}</Text>
                        <Text className='coupon-item-type'>{COUPON_TYPE_LABEL[couponType] || '优惠券'}</Text>
                        {coupon.minAmount > 0 && <Text className='coupon-item-condition'>满¥{coupon.minAmount}可用</Text>}
                        {coupon.endTime && <Text className='coupon-item-expire'>有效期至 {new Date(coupon.endTime).toLocaleDateString('zh-CN')}</Text>}
                      </View>
                    </View>
                    {isSelected && <Text className='coupon-item-check'>✓</Text>}
                  </View>
                );
              })}
              {couponList.length === 0 && (
                <View className='coupon-empty'>
                  <Text className='coupon-empty-text'>暂无可用优惠券</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
