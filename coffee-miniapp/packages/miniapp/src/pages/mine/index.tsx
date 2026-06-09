import { View, Text, Image } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { getUserProfile, getWallet, getMyCoupons } from '../../services/api';
import { http } from '../../services/request';
import { useAppStore } from '../../store';
import './index.scss';

export default function Mine() {
  const [userInfo, setUserInfo] = useState<any>(null);
  const [wallet, setWallet] = useState<any>({ balance: 0, points: 0 });
  const [couponCount, setCouponCount] = useState(0);
  const { token, logout } = useAppStore();

  useDidShow(() => {
    if (token) { loadData(); }
  });

  const loadData = async () => {
    try {
      const [profile, walletData, coupons] = await Promise.all([
        getUserProfile().catch(() => null),
        getWallet().catch(() => ({ balance: 0, points: 0 })),
        getMyCoupons().catch(() => []),
      ]);
      if (profile) setUserInfo(profile);
      setWallet(walletData);
      const couponList = Array.isArray(coupons) ? coupons : [];
      setCouponCount(couponList.filter((c: any) => c.status !== 'EXPIRED').length);
    } catch (e) { console.error(e); }
  };

  const handleLogout = () => {
    http.clearToken();
    logout();
    setUserInfo(null);
  };

  const menuItems = [
    { icon: '🎫', label: '我的优惠券', url: '/pages/coupon/index' },
    { icon: '📍', label: '收货地址', url: '/pages/address/index' },
    { icon: '❤️', label: '我的收藏', url: '/pages/favorites/index' },
    { icon: '💰', label: '充值中心', url: '/pages/recharge/index' },
    { icon: '⚙️', label: '设置', action: 'settings' },
  ];

  return (
    <View className='mine-page'>
      {/* 用户信息卡片 */}
      <View className='user-card'>
        {token && userInfo ? (
          <View className='user-info'>
            <View className='avatar'>{userInfo.avatarUrl ? <Image src={userInfo.avatarUrl} mode='aspectFill' /> : <Text className='avatar-text'>{(userInfo.nickname || '用户')[0]}</Text>}</View>
            <View className='user-detail'>
              <Text className='nickname'>{userInfo.nickname || '用户'}</Text>
              <Text className='member-level'>会员等级：Lv.{userInfo.memberLevel || 1}</Text>
            </View>
          </View>
        ) : (
          <View className='login-prompt' onClick={() => Taro.navigateTo({ url: '/pages/login/index' })}>
            <View className='avatar'><Text className='avatar-text'>?</Text></View>
            <Text className='login-text'>点击登录</Text>
          </View>
        )}
      </View>

      {/* 钱包 */}
      <View className='wallet-card'>
        <View className='wallet-item' onClick={() => Taro.navigateTo({ url: '/pages/recharge/index' })}>
          <Text className='wallet-value'>{wallet.balance || 0}</Text>
          <Text className='wallet-label'>余额(元)</Text>
        </View>
        <View className='wallet-divider' />
        <View className='wallet-item'>
          <Text className='wallet-value'>{wallet.points || 0}</Text>
          <Text className='wallet-label'>积分</Text>
        </View>
        <View className='wallet-divider' />
        <View className='wallet-item' onClick={() => Taro.navigateTo({ url: '/pages/coupon/index' })}>
          <Text className='wallet-value'>{couponCount}</Text>
          <Text className='wallet-label'>优惠券</Text>
        </View>
      </View>

      {/* 菜单列表 */}
      <View className='menu-list'>
        {menuItems.map((item, i) => (
          <View className='menu-item' key={i} onClick={() => item.url ? Taro.navigateTo({ url: item.url }) : Taro.showToast({ title: '功能开发中', icon: 'none' })}>
            <Text className='menu-icon'>{item.icon}</Text>
            <Text className='menu-label'>{item.label}</Text>
            <Text className='menu-arrow'>›</Text>
          </View>
        ))}
      </View>

      {token && (
        <View className='logout-btn' onClick={handleLogout}>
          <Text>退出登录</Text>
        </View>
      )}
    </View>
  );
}
