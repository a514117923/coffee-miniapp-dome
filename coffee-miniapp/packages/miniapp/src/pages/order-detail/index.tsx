import { View, Text } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { getOrderDetail, cancelOrder, balancePay, getWallet } from '../../services/api';
import './index.scss';

const STATUS_MAP: Record<number, { label: string; color: string; desc: string }> = {
  1: { label: '待支付', color: '#FF9800', desc: '请在30分钟内完成支付' },
  2: { label: '已支付', color: '#2196F3', desc: '商家正在准备中' },
  3: { label: '制作中', color: '#2196F3', desc: '您的饮品正在制作中' },
  4: { label: '已完成', color: '#4CAF50', desc: '感谢您的惠顾' },
  5: { label: '已取消', color: '#999', desc: '订单已取消' },
};

const PAYMENT_MAP: Record<string, string> = {
  WECHAT: '微信支付',
  ALIPAY: '支付宝',
  BALANCE: '余额支付',
};

export default function OrderDetail() {
  const { id } = Taro.getCurrentInstance().router?.params as any;
  const [order, setOrder] = useState<any>(null);

  useDidShow(() => {
    if (id) loadOrder();
  });

  const loadOrder = async () => {
    try {
      const data: any = await getOrderDetail(id);
      setOrder(data);
    } catch (e) { console.error(e); }
  };

  const handleCancel = async () => {
    try {
      await cancelOrder(id);
      Taro.showToast({ title: '已取消', icon: 'success' });
      loadOrder();
    } catch (e: any) {
      Taro.showToast({ title: e.message || '取消失败', icon: 'none' });
    }
  };

  const handlePay = async () => {
    try {
      const wallet: any = await getWallet();
      const balance = wallet?.balance ?? 0;
      if (balance < order.payAmount) {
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
      await balancePay({ orderId: order.id || order.orderId });
      Taro.showToast({ title: '支付成功', icon: 'success' });
      loadOrder();
    } catch (e: any) {
      Taro.showToast({ title: e.message || '支付失败', icon: 'none' });
    }
  };

  if (!order) {
    return <View className='order-detail-page'><View className='loading'><Text>加载中...</Text></View></View>;
  }

  const statusInfo = STATUS_MAP[order.status] || { label: '未知', color: '#999', desc: '' };

  return (
    <View className='order-detail-page'>
      {/* 状态头部 */}
      <View className='status-header' style={{ background: statusInfo.color }}>
        <Text className='status-label'>{statusInfo.label}</Text>
        <Text className='status-desc'>{statusInfo.desc}</Text>
      </View>

      {/* 配送信息 */}
      <View className='section'>
        <View className='section-title'><Text>📍 取餐信息</Text></View>
        <View className='info-row'>
          <Text className='info-label'>门店</Text>
          <Text className='info-value'>{order.store?.name || '默认门店'}</Text>
        </View>
        <View className='info-row'>
          <Text className='info-label'>方式</Text>
          <Text className='info-value'>{order.deliveryType === 'PICKUP' ? '门店自提' : '外卖配送'}</Text>
        </View>
      </View>

      {/* 商品列表 */}
      <View className='section'>
        <View className='section-title'><Text>☕ 商品明细</Text></View>
        {order.items?.map((item: any, i: number) => (
          <View className='goods-item' key={i}>
            <View className='goods-info'>
              <Text className='goods-name'>{item.productName}</Text>
              {item.specs && <Text className='goods-specs'>{JSON.stringify(item.specs)}</Text>}
            </View>
            <Text className='goods-qty'>x{item.quantity}</Text>
            <Text className='goods-price'>¥{item.subtotal}</Text>
          </View>
        ))}
      </View>

      {/* 支付信息 */}
      <View className='section'>
        <View className='section-title'><Text>💳 支付信息</Text></View>
        <View className='info-row'>
          <Text className='info-label'>订单号</Text>
          <Text className='info-value order-no'>{order.orderNo}</Text>
        </View>
        <View className='info-row'>
          <Text className='info-label'>支付方式</Text>
          <Text className='info-value'>{PAYMENT_MAP[order.paymentType] || order.paymentType}</Text>
        </View>
        <View className='info-row'>
          <Text className='info-label'>下单时间</Text>
          <Text className='info-value'>{new Date(order.createdAt).toLocaleString('zh-CN')}</Text>
        </View>
        <View className='price-total'>
          <Text className='total-label'>实付金额</Text>
          <Text className='total-price'>¥{order.payAmount}</Text>
        </View>
      </View>

      {/* 操作按钮 */}
      {order.status === 1 && (
        <View className='action-bar'>
          <View className='btn-cancel' onClick={handleCancel}><Text>取消订单</Text></View>
          <View className='btn-pay' onClick={handlePay}><Text>去支付</Text></View>
        </View>
      )}
      {order.status === 4 && (
        <View className='action-bar'>
          <View className='btn-reorder' onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}><Text>再来一单</Text></View>
        </View>
      )}
    </View>
  );
}
