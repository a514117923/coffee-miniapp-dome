import { View, Text } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { getAddresses, deleteAddress } from '../../services/api';
import { useAppStore } from '../../store';
import './index.scss';

export default function Address() {
  const [addresses, setAddresses] = useState<any[]>([]);
  const { token } = useAppStore();
  const isSelectMode = Taro.getCurrentInstance().router?.params?.select === '1';

  useDidShow(() => {
    if (!token) {
      Taro.navigateTo({ url: '/pages/login/index' });
      return;
    }
    loadAddresses();
  });

  const loadAddresses = async () => {
    try {
      const data: any = await getAddresses();
      setAddresses(Array.isArray(data) ? data : data?.list || []);
    } catch (e) { console.error(e); }
  };

  const handleDelete = (id: number) => {
    Taro.showModal({
      title: '确认删除',
      content: '删除后不可恢复',
      success: async (res) => {
        if (res.confirm) {
          await deleteAddress(id);
          loadAddresses();
        }
      },
    });
  };

  return (
    <View className='address-page'>
      {addresses.map((addr: any) => (
        <View className='address-card' key={addr.id}>
          <View className='address-info' onClick={() => {
            if (isSelectMode) {
              Taro.setStorageSync('selectedAddress', addr);
              Taro.navigateBack();
            }
          }}>
            <View className='address-top'>
              <Text className='address-name'>{addr.name}</Text>
              <Text className='address-phone'>{addr.phone}</Text>
              {addr.isDefault && <Text className='default-tag'>默认</Text>}
            </View>
            <Text className='address-detail'>{addr.province}{addr.city}{addr.district}{addr.detail}</Text>
          </View>
          <View className='address-actions'>
            <Text className='action-edit' onClick={() => Taro.navigateTo({ url: `/pages/address-edit/index?id=${addr.id}` })}>编辑</Text>
            <Text className='action-delete' onClick={() => handleDelete(addr.id)}>删除</Text>
          </View>
        </View>
      ))}

      {addresses.length === 0 && (
        <View className='empty-state'>
          <Text className='empty-icon'>📍</Text>
          <Text className='empty-text'>暂无收货地址</Text>
        </View>
      )}

      <View className='add-btn' onClick={() => Taro.navigateTo({ url: '/pages/address-edit/index' })}>
        <Text className='add-btn-text'>+ 新增收货地址</Text>
      </View>
    </View>
  );
}
