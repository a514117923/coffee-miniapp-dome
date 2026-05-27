import { View, Text, Image, Swiper, SwiperItem } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { getProducts, getNearbyStores, getAvailableCoupons } from '../../services/api';
import { useAppStore } from '../../store';
import './index.scss';

export default function Home() {
  const [banners] = useState([
    { id: 1, image: 'https://via.placeholder.com/750x300/0D47A1/ffffff?text=CoffeeNow', title: '新用户首单立减' },
    { id: 2, image: 'https://via.placeholder.com/750x300/1565C0/ffffff?text=买一送一', title: '买一送一' },
    { id: 3, image: 'https://via.placeholder.com/750x300/F44336/ffffff?text=限时折扣', title: '限时折扣' },
  ]);
  const [categories, setCategories] = useState<any[]>([]);
  const [recommendProducts, setRecommendProducts] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [storeName, setStoreName] = useState('选择门店');
  const { setCurrentStore } = useAppStore();

  useDidShow(() => {
    loadData();
  });

  const loadData = async () => {
    try {
      const [categoriesData, storesData, couponsData] = await Promise.all([
        getProducts(),
        getNearbyStores(),
        getAvailableCoupons().catch(() => []),
      ]);

      // API 返回「分类→商品」嵌套结构: [{id, name, products:[{id, name, imageUrl, basePrice,...}]}]
      if (Array.isArray(categoriesData)) {
        setCategories(categoriesData);
        // 从全部分类中提取扁平商品列表用于推荐
        const allProducts: any[] = [];
        categoriesData.forEach((cat: any) => {
          if (cat.products && Array.isArray(cat.products)) {
            cat.products.forEach((p: any) => allProducts.push({ ...p, _categoryName: cat.name }));
          }
        });
        setRecommendProducts(allProducts.slice(0, 4));
      }

      if (Array.isArray(storesData) && storesData.length > 0) {
        setStoreName(storesData[0].name);
        setCurrentStore(storesData[0]);
      }

      setCoupons(Array.isArray(couponsData) ? couponsData.slice(0, 3) : []);
    } catch (e) {
      console.error('加载数据失败', e);
    }
  };

  return (
    <View className='home-page'>
      {/* 顶部栏 */}
      <View className='header'>
        <View className='store-picker' onClick={() => Taro.navigateTo({ url: '/pages/store-list/index' })}>
          <Text className='store-name'>{storeName}</Text>
          <Text className='store-arrow'>▼</Text>
        </View>
        <View className='header-actions'>
          <Text className='action-icon' onClick={() => Taro.navigateTo({ url: '/pages/search/index' })}>🔍</Text>
        </View>
      </View>

      {/* 轮播图 */}
      <Swiper className='banner-swiper' autoplay circular indicatorDots indicatorColor='rgba(255,255,255,0.4)' indicatorActiveColor='#ffffff'>
        {banners.map((banner) => (
          <SwiperItem key={banner.id}>
            <View className='banner-item' style={{ background: '#0D47A1' }}>
              <Text className='banner-text'>{banner.title}</Text>
            </View>
          </SwiperItem>
        ))}
      </Swiper>

      {/* 功能入口 */}
      <View className='quick-actions'>
        <View className='action-item' onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}>
          <View className='action-icon-wrap' style={{ background: 'rgba(13,71,161,0.1)' }}>
            <Text style={{ fontSize: '40px' }}>☕</Text>
          </View>
          <Text className='action-label'>点单</Text>
        </View>
        <View className='action-item' onClick={() => Taro.navigateTo({ url: '/pages/coupon/index' })}>
          <View className='action-icon-wrap' style={{ background: 'rgba(244,67,54,0.1)' }}>
            <Text style={{ fontSize: '40px' }}>🎫</Text>
          </View>
          <Text className='action-label'>优惠券</Text>
        </View>
        <View className='action-item' onClick={() => Taro.navigateTo({ url: '/pages/order/index' })}>
          <View className='action-icon-wrap' style={{ background: 'rgba(76,175,80,0.1)' }}>
            <Text style={{ fontSize: '40px' }}>📋</Text>
          </View>
          <Text className='action-label'>我的订单</Text>
        </View>
        <View className='action-item' onClick={() => Taro.navigateTo({ url: '/pages/favorites/index' })}>
          <View className='action-icon-wrap' style={{ background: 'rgba(255,152,0,0.1)' }}>
            <Text style={{ fontSize: '40px' }}>❤️</Text>
          </View>
          <Text className='action-label'>收藏</Text>
        </View>
      </View>

      {/* 优惠券横幅 */}
      {coupons.length > 0 && (
        <View className='coupon-banner' onClick={() => Taro.navigateTo({ url: '/pages/coupon/index' })}>
          <Text className='coupon-title'>🎁 领券中心</Text>
          <View className='coupon-list'>
            {coupons.map((c: any) => (
              <View className='coupon-mini' key={c.id}>
                <Text className='coupon-value'>¥{c.discountValue}</Text>
                <Text className='coupon-condition'>满{c.threshold}可用</Text>
              </View>
            ))}
          </View>
          <Text className='coupon-more'>更多 ›</Text>
        </View>
      )}

      {/* 分类入口 */}
      <View className='category-section'>
        <View className='section-header'>
          <Text className='section-title'>热门分类</Text>
          <Text className='section-more' onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}>查看全部 ›</Text>
        </View>
        <View className='category-grid'>
          {categories.slice(0, 5).map((cat: any) => (
            <View
              className='category-item'
              key={cat.id}
              onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}
            >
              <View className='category-icon'>{cat.icon ? <Image src={cat.icon} mode='aspectFill' /> : <Text>☕</Text>}</View>
              <Text className='category-name'>{cat.name}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 推荐商品 */}
      <View className='recommend-section'>
        <View className='section-header'>
          <Text className='section-title'>为你推荐</Text>
        </View>
        <View className='product-grid'>
          {recommendProducts.map((product: any) => (
            <View
              className='product-card'
              key={product.id}
              onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}
            >
              <Image className='product-image' src={product.imageUrl} mode='aspectFill' />
              <View className='product-info'>
                <Text className='product-name'>{product.name}</Text>
                <View className='product-price-row'>
                  <Text className='product-price'>¥{product.basePrice}</Text>
                  <Text className='product-add'>+</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
