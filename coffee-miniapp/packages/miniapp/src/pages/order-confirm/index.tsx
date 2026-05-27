import { View, Text } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { createOrder, createPayment, balancePay, calculateDeliveryFee } from '../../services/api';
import { useAppStore } from '../../store';
import './index.scss';

const PAYMENT_METHODS = [
  { key: 'WECHAT', label: '微信支付', icon: '💚' },
  { key: 'ALIPAY', label: '支付宝', icon: '🔵' },
  { key: 'BALANCE', label: '余额支付', icon: '💰' },
];

export default function OrderConfirm() {
  const { cartItems, cartStoreId, cartStoreName, deliveryType, clearCart, getCartTotal } = useAppStore();
  const [paymentMethod, setPaymentMethod] = useState('WECHAT');
  const [remark, setRemark] = useState('');
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const cartTotal = getCartTotal();
  const totalAmount = cartTotal + deliveryFee;

  const handleSubmit = async () => {
    if (cartItems.length === 0) {
      Taro.showToast({ title: '购物车为空', icon: 'none' });
      return;
    }
    if (!cartStoreId) {
      Taro.showToast({ title: '请先选择门店', icon: 'none' });
      return;
    }
    setSubmitting(true);
    try {
      // orderType: 1=自提(PICKUP), 2=配送(DELIVERY)
      const orderType = deliveryType === 'DELIVERY' ? 2 : 1;
      const orderData = {
        storeId: cartStoreId,
        orderType,
        items: cartItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          specs: item.specs || [],
        })),
        remark: remark || undefined,
        couponId: undefined,
      };

      const order: any = await createOrder(orderData);

      // 发起支付
      if (paymentMethod === 'BALANCE') {
        await balancePay({ orderId: order.id });
      } else {
        await createPayment({ orderId: order.id, paymentMethod: paymentMethod });
      }

      clearCart();
      Taro.showToast({ title: '下单成功', icon: 'success' });
      setTimeout(() => {
        Taro.redirectTo({ url: `/pages/order-detail/index?id=${order.id}` });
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
          <View className='delivery-info'>
            <Text className='address-text'>请选择配送地址</Text>
            <Text className='delivery-fee'>配送费：¥{deliveryFee}</Text>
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
            <View className={`payment-radio ${paymentMethod === method.key ? 'checked' : ''}`} />
          </View>
        ))}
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
    </View>
  );
}
