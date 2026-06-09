import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import './index.scss';

export default function PayResult() {
  const params = Taro.getCurrentInstance().router?.params as any;
  const orderId = params?.orderId || '';
  const orderNo = params?.orderNo || '';
  const pickupCode = params?.pickupCode || '';
  const payAmount = params?.payAmount || '0.00';

  /** 查看订单详情 */
  const handleViewOrder = () => {
    if (orderId) {
      Taro.navigateTo({ url: `/pages/order-detail/index?id=${orderId}` });
    }
  };

  /** 再来一单 */
  const handleReorder = () => {
    Taro.switchTab({ url: '/pages/menu/index' });
  };

  return (
    <View className='pay-result-page'>
      {/* 支付成功状态 */}
      <View className='result-header'>
        <View className='success-icon'>
          <Text className='icon-check'>✓</Text>
        </View>
        <Text className='success-title'>支付成功</Text>
        <Text className='success-subtitle'>感谢您的购买，请妥善保管取餐码</Text>
      </View>

      {/* 取餐码 */}
      {pickupCode && (
        <View className='pickup-code-section'>
          <Text className='pickup-label'>取餐码</Text>
          <Text className='pickup-code'>#{pickupCode}</Text>
          <Text className='pickup-tip'>请凭此码到门店取餐</Text>
        </View>
      )}

      {/* 订单信息 */}
      <View className='order-info-section'>
        <View className='info-row'>
          <Text className='info-label'>订单号</Text>
          <Text className='info-value'>{orderNo || '--'}</Text>
        </View>
        <View className='info-row'>
          <Text className='info-label'>支付金额</Text>
          <Text className='info-value amount'>¥{payAmount}</Text>
        </View>
      </View>

      {/* 操作按钮 */}
      <View className='action-buttons'>
        <View className='btn-view-order' onClick={handleViewOrder}>
          <Text className='btn-text'>查看订单详情</Text>
        </View>
        <View className='btn-reorder' onClick={handleReorder}>
          <Text className='btn-text'>再来一单</Text>
        </View>
      </View>
    </View>
  );
}
