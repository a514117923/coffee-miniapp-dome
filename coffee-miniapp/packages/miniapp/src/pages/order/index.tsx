import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState, useCallback, useRef } from 'react';
import { getUserOrders } from '../../services/api';
import { useAppStore } from '../../store';
import './index.scss';

const STATUS_MAP: Record<number, { label: string; color: string }> = {
  1: { label: '待支付', color: '#FF9800' },
  2: { label: '制作中', color: '#2196F3' },
  3: { label: '制作中', color: '#2196F3' },
  4: { label: '已完成', color: '#4CAF50' },
  5: { label: '已取消', color: '#999' },
  6: { label: '已取消', color: '#999' },
};

const TABS = [
  { label: '全部', status: 0 },
  { label: '待支付', status: 1 },
  { label: '制作中', status: 2 },
  { label: '已完成', status: 4 },
];

export default function Order() {
  const [orders, setOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const activeTabRef = useRef(0);
  const { token } = useAppStore();

  const loadOrders = useCallback(async (tabIndex?: number) => {
    const tab = tabIndex !== undefined ? tabIndex : activeTabRef.current;
    const tabStatus = TABS[tab].status;
    // tabStatus === 0 表示"全部"，不传 status 参数；其他值为具体状态码
    const status = tabStatus !== 0 ? tabStatus : undefined;
    try {
      const data: any = await getUserOrders(status, 1);
      setOrders(data?.items || []);
    } catch (e) { console.error(e); }
  }, []);

  useDidShow(() => {
    if (!token) {
      Taro.navigateTo({ url: '/pages/login/index' });
      return;
    }
    loadOrders();
  });

  const handleTabClick = (index: number) => {
    setActiveTab(index);
    activeTabRef.current = index;
    loadOrders(index);
  };

  return (
    <View className='order-page'>
      <View className='order-header'>
        <Text className='header-title'>我的订单</Text>
      </View>
      <View className='order-tabs'>
        {TABS.map((tab, i) => (
          <Text key={i} className={`tab ${activeTab === i ? 'active' : ''}`} onClick={() => handleTabClick(i)}>{tab.label}</Text>
        ))}
      </View>
      <ScrollView className='order-list' scrollY>
        {orders.map((order: any) => (
          <View className='order-card' key={order.id} onClick={() => Taro.navigateTo({ url: `/pages/order-detail/index?id=${order.id}` })}>
            <View className='order-top'>
              <Text className='store-name'>{order.store?.name || '门店'}</Text>
              <Text className='order-status' style={{ color: STATUS_MAP[order.status]?.color }}>{STATUS_MAP[order.status]?.label}</Text>
            </View>
            {order.items?.map((item: any) => (
              <View className='order-item' key={item.id}>
                <Text className='item-name'>{item.productName}</Text>
                <Text className='item-qty'>x{item.quantity}</Text>
                <Text className='item-price'>¥{item.subtotal}</Text>
              </View>
            ))}
            <View className='order-bottom'>
              <Text className='order-time'>{new Date(order.createdAt).toLocaleString('zh-CN')}</Text>
              <Text className='order-total'>实付 ¥{order.payAmount}</Text>
            </View>
          </View>
        ))}
        {orders.length === 0 && <View className='empty'><Text>暂无订单</Text></View>}
      </ScrollView>
    </View>
  );
}
