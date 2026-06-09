import { View, Text, Image, Textarea } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState, useMemo } from 'react';
import { useAppStore } from '../../store';
import './index.scss';

const DELIVERY_FEE = 5;

export default function Cart() {
  const {
    cartItems,
    cartStoreId,
    cartStoreName,
    deliveryType,
    setDeliveryType,
    updateQuantity,
    removeFromCart,
    getCartTotal,
    getCartCount,
  } = useAppStore();

  const [remark, setRemark] = useState('');
  const [selectedAddress, setSelectedAddress] = useState<any>(null);

  // 页面显示时读取已选地址（从地址列表页返回时会更新）
  useDidShow(() => {
    const addr = Taro.getStorageSync('selectedAddress');
    if (addr) {
      setSelectedAddress(addr);
    }
  });

  /** 跳转地址列表 */
  const handleGoAddress = () => {
    Taro.navigateTo({ url: '/pages/address/index?select=1' });
  };

  const cartTotal = getCartTotal();
  const cartCount = getCartCount();
  const deliveryFee = deliveryType === 'DELIVERY' ? DELIVERY_FEE : 0;
  const payableAmount = Math.max(cartTotal + deliveryFee, 0.01);

  /** 构造规格展示文本 */
  const specLabel = useMemo(() => {
    return (specs: any[]) => {
      if (!specs || specs.length === 0) return '';
      return specs.map((s: any) => s.name).join('/');
    };
  }, []);

  /** 配送方式切换 */
  const handleDeliverySwitch = (type: 'PICKUP' | 'DELIVERY') => {
    setDeliveryType(type);
  };

  /** 去结算 */
  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Taro.showToast({ title: '购物车是空的', icon: 'none' });
      return;
    }

    // 外送模式下检查地址
    if (deliveryType === 'DELIVERY') {
      const addr = Taro.getStorageSync('selectedAddress');
      if (!addr) {
        Taro.showModal({
          title: '提示',
          content: '请先选择配送地址',
          confirmText: '去选择',
          success: (res) => {
            if (res.confirm) {
              Taro.navigateTo({ url: '/pages/address/index?select=1' });
            }
          },
        });
        return;
      }
    }

    Taro.navigateTo({ url: '/pages/order-confirm/index' });
  };

  return (
    <View className='cart-page'>
      {/* 顶部配送方式切换 */}
      <View className='delivery-switch'>
        <View
          className={`switch-item ${deliveryType === 'PICKUP' ? 'active' : ''}`}
          onClick={() => handleDeliverySwitch('PICKUP')}
        >
          <Text className='switch-icon'>🏠</Text>
          <Text className='switch-label'>到店自取</Text>
        </View>
        <View
          className={`switch-item ${deliveryType === 'DELIVERY' ? 'active' : ''}`}
          onClick={() => handleDeliverySwitch('DELIVERY')}
        >
          <Text className='switch-icon'>🛵</Text>
          <Text className='switch-label'>外送</Text>
        </View>
      </View>

      {/* 外送模式下的地址展示区域 */}
      {deliveryType === 'DELIVERY' && (
        <View className='address-section' onClick={handleGoAddress}>
          {selectedAddress ? (
            <View className='address-info'>
              <View className='address-header'>
                <Text className='address-contact'>{selectedAddress.name}</Text>
                <Text className='address-phone'>{selectedAddress.phone}</Text>
              </View>
              <Text className='address-detail'>
                {selectedAddress.province}{selectedAddress.city}{selectedAddress.district}{selectedAddress.detail}
              </Text>
            </View>
          ) : (
            <View className='address-empty'>
              <Text className='address-empty-icon'>📍</Text>
              <Text className='address-empty-text'>请选择配送地址</Text>
            </View>
          )}
          <Text className='address-arrow'>›</Text>
        </View>
      )}

      {cartItems.length === 0 ? (
        /* 空购物车 */
        <View className='empty-cart'>
          <Text className='empty-icon'>🛒</Text>
          <Text className='empty-text'>购物车是空的</Text>
          <View className='empty-btn' onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}>
            <Text className='empty-btn-text'>去逛逛</Text>
          </View>
        </View>
      ) : (
        <>
          {/* 购物车商品列表 */}
          <View className='cart-list'>
            <View className='cart-list-header'>
              <Text className='store-name clickable' onClick={() => Taro.navigateTo({ url: '/pages/store-list/index' })}>
                {cartStoreName || '默认门店'} ›
              </Text>
              <Text className='item-count'>共{cartCount}件商品</Text>
            </View>

            {cartItems.map((item, index) => (
              <View className='cart-item' key={`${item.productId}-${index}`}>
                <Image className='item-image' src={item.productImage} mode='aspectFill' />
                <View className='item-detail'>
                  <Text className='item-name'>{item.productName}</Text>
                  {item.specs && item.specs.length > 0 && (
                    <Text className='item-specs'>{specLabel(item.specs)}</Text>
                  )}
                  <View className='item-bottom'>
                    <Text className='item-price'>¥{item.unitPrice.toFixed(2)}</Text>
                    <View className='quantity-control'>
                      <View
                        className='qty-btn minus'
                        onClick={() => updateQuantity(index, item.quantity - 1)}
                      >
                        <Text className='qty-icon'>-</Text>
                      </View>
                      <Text className='qty-num'>{item.quantity}</Text>
                      <View
                        className='qty-btn plus'
                        onClick={() => updateQuantity(index, item.quantity + 1)}
                      >
                        <Text className='qty-icon'>+</Text>
                      </View>
                    </View>
                  </View>
                </View>
                <View className='delete-btn' onClick={() => removeFromCart(index)}>
                  <Text className='delete-icon'>✕</Text>
                </View>
              </View>
            ))}
          </View>

          {/* 备注输入 */}
          <View className='remark-section'>
            <Text className='remark-label'>备注</Text>
            <Textarea
              className='remark-input'
              placeholder='如：少冰、半糖、不要香菜'
              placeholderClass='remark-placeholder'
              value={remark}
              onInput={(e) => setRemark(e.detail.value)}
              maxlength={200}
              autoHeight
            />
          </View>

          {/* 价格汇总 */}
          <View className='price-summary'>
            <View className='price-row'>
              <Text className='price-label'>商品合计</Text>
              <Text className='price-value'>¥{cartTotal.toFixed(2)}</Text>
            </View>
            <View className='price-row'>
              <Text className='price-label'>配送费</Text>
              <Text className='price-value'>
                {deliveryFee > 0 ? `¥${deliveryFee.toFixed(2)}` : '免配送费'}
              </Text>
            </View>
            <View className='price-row total'>
              <Text className='price-label'>应付金额</Text>
              <Text className='price-value'>¥{payableAmount.toFixed(2)}</Text>
            </View>
          </View>
        </>
      )}

      {/* 底部结算栏 */}
      <View className='checkout-bar'>
        <View className='checkout-info'>
          <Text className='checkout-label'>合计：</Text>
          <Text className='checkout-price'>¥{payableAmount.toFixed(2)}</Text>
        </View>
        <View
          className={`checkout-btn ${cartItems.length === 0 ? 'disabled' : ''}`}
          onClick={handleCheckout}
        >
          <Text className='checkout-btn-text'>去结算</Text>
        </View>
      </View>
    </View>
  );
}
