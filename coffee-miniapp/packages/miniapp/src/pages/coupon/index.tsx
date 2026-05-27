import { View, Text } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { getAvailableCoupons, getMyCoupons, claimCoupon } from '../../services/api';
import './index.scss';

const TABS = [
  { key: 'available', label: '领券中心' },
  { key: 'mine', label: '我的优惠券' },
  { key: 'expired', label: '已过期' },
];

export default function Coupon() {
  const [activeTab, setActiveTab] = useState('available');
  const [availableCoupons, setAvailableCoupons] = useState<any[]>([]);
  const [myCoupons, setMyCoupons] = useState<any[]>([]);
  const [expiredCoupons, setExpiredCoupons] = useState<any[]>([]);

  useDidShow(() => { loadData(); });

  const loadData = async () => {
    try {
      const [available, mine] = await Promise.all([
        getAvailableCoupons().catch(() => []),
        getMyCoupons().catch(() => []),
      ]);
      setAvailableCoupons(Array.isArray(available) ? available : []);
      const mineList = Array.isArray(mine) ? mine : [];
      setMyCoupons(mineList.filter((c: any) => c.status !== 'EXPIRED'));
      setExpiredCoupons(mineList.filter((c: any) => c.status === 'EXPIRED'));
    } catch (e) { console.error(e); }
  };

  const handleClaim = async (couponId: number) => {
    try {
      await claimCoupon(couponId);
      Taro.showToast({ title: '领取成功', icon: 'success' });
      loadData();
    } catch (e: any) {
      Taro.showToast({ title: e.message || '领取失败', icon: 'none' });
    }
  };

  const currentList = activeTab === 'available' ? availableCoupons
    : activeTab === 'mine' ? myCoupons
    : expiredCoupons;

  return (
    <View className='coupon-page'>
      {/* Tab 切换 */}
      <View className='tab-bar'>
        {TABS.map(tab => (
          <View key={tab.key} className={`tab-item ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}>
            <Text>{tab.label}</Text>
          </View>
        ))}
      </View>

      {/* 优惠券列表 */}
      <View className='coupon-list'>
        {currentList.map((coupon: any) => (
          <View className={`coupon-card ${activeTab === 'expired' ? 'disabled' : ''}`} key={coupon.id}>
            <View className='coupon-left'>
              <Text className='coupon-symbol'>¥</Text>
              <Text className='coupon-value'>{coupon.discountValue}</Text>
            </View>
            <View className='coupon-right'>
              <Text className='coupon-name'>{coupon.name}</Text>
              <Text className='coupon-condition'>满{coupon.threshold || coupon.minOrderAmount}元可用</Text>
              <Text className='coupon-time'>
                {coupon.startTime ? new Date(coupon.startTime).toLocaleDateString('zh-CN') : ''} - {coupon.endTime ? new Date(coupon.endTime).toLocaleDateString('zh-CN') : ''}
              </Text>
            </View>
            {activeTab === 'available' && (
              <View className='coupon-action' onClick={() => handleClaim(coupon.id)}>
                <Text className='action-text'>领取</Text>
              </View>
            )}
            {activeTab === 'mine' && (
              <View className='coupon-action used' onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}>
                <Text className='action-text'>去使用</Text>
              </View>
            )}
          </View>
        ))}

        {currentList.length === 0 && (
          <View className='empty-state'>
            <Text className='empty-icon'>🎫</Text>
            <Text className='empty-text'>暂无优惠券</Text>
          </View>
        )}
      </View>
    </View>
  );
}
