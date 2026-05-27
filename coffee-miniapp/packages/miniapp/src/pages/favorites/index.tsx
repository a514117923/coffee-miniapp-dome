import { View, Text } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { getFavorites, removeFavorite } from '../../services/api';
import './index.scss';

export default function Favorites() {
  const [favorites, setFavorites] = useState<any[]>([]);

  useDidShow(() => { loadFavorites(); });

  const loadFavorites = async () => {
    try {
      const data: any = await getFavorites();
      setFavorites(Array.isArray(data) ? data : data?.list || []);
    } catch (e) { console.error(e); }
  };

  const handleRemove = async (productId: number) => {
    try {
      await removeFavorite(productId);
      Taro.showToast({ title: '已取消收藏', icon: 'success' });
      loadFavorites();
    } catch (e) { console.error(e); }
  };

  return (
    <View className='favorites-page'>
      <View className='page-header'>
        <Text className='page-title'>我的收藏</Text>
      </View>

      {favorites.map((fav: any) => (
        <View className='fav-card' key={fav.id}>
          <View className='fav-product' onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}>
            <View className='fav-img'>
              <Text className='img-placeholder'>☕</Text>
            </View>
            <View className='fav-info'>
              <Text className='fav-name'>{fav.product?.name || '商品'}</Text>
              <Text className='fav-price'>¥{fav.product?.basePrice || 0}</Text>
            </View>
          </View>
          <View className='fav-actions'>
            <Text className='fav-add' onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}>加入购物车</Text>
            <Text className='fav-remove' onClick={() => handleRemove(fav.productId)}>取消收藏</Text>
          </View>
        </View>
      ))}

      {favorites.length === 0 && (
        <View className='empty-state'>
          <Text className='empty-icon'>❤️</Text>
          <Text className='empty-text'>暂无收藏</Text>
          <View className='empty-btn' onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}>
            <Text>去逛逛</Text>
          </View>
        </View>
      )}
    </View>
  );
}
