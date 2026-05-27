import { View, Text } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { getNearbyStores } from '../../services/api';
import { useAppStore } from '../../store';
import './index.scss';

export default function StoreList() {
  const [stores, setStores] = useState<any[]>([]);
  const { setCurrentStore } = useAppStore();

  useDidShow(() => { loadStores(); });

  const loadStores = async () => {
    try {
      const data: any = await getNearbyStores();
      setStores(Array.isArray(data) ? data : []);
    } catch (e) { console.error(e); }
  };

  const handleSelect = (store: any) => {
    setCurrentStore(store);
    Taro.showToast({ title: `已选择：${store.name}`, icon: 'success' });
    setTimeout(() => Taro.navigateBack(), 1000);
  };

  return (
    <View className='store-list-page'>
      <View className='page-header'>
        <Text className='page-title'>选择门店</Text>
        <Text className='page-subtitle'>请选择您要取餐的门店</Text>
      </View>

      {stores.map((store: any) => (
        <View className='store-card' key={store.id} onClick={() => handleSelect(store)}>
          <View className='store-info'>
            <View className='store-name-row'>
              <Text className='store-name'>{store.name}</Text>
              {store.status === 1 && <Text className='store-open'>营业中</Text>}
            </View>
            <Text className='store-address'>{store.address}</Text>
            <View className='store-meta'>
              <Text className='store-hours'>🕐 {store.businessHours || '08:00-22:00'}</Text>
              {store.distance && <Text className='store-distance'>📍 {store.distance}km</Text>}
            </View>
          </View>
          <View className='store-action'>
            <Text className='select-btn'>选择</Text>
          </View>
        </View>
      ))}

      {stores.length === 0 && (
        <View className='empty-state'>
          <Text className='empty-icon'>📍</Text>
          <Text className='empty-text'>附近暂无门店</Text>
        </View>
      )}
    </View>
  );
}
