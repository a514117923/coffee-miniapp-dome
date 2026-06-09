import { View, Text, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState } from 'react';
import { searchProducts } from '../../services/api';
import './index.scss';

export default function Search() {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!keyword.trim()) return;
    try {
      const data: any = await searchProducts(keyword);
      setResults(Array.isArray(data) ? data : []);
      setSearched(true);
    } catch (e) { console.error(e); }
  };

  const hotKeywords = ['拿铁', '美式', '抹茶', '焦糖', '卡布奇诺', '冰沙'];

  return (
    <View className='search-page'>
      {/* 搜索框 */}
      <View className='search-bar'>
        <View className='search-input-wrap'>
          <Text className='search-icon'>🔍</Text>
          <Input
            className='search-input'
            placeholder='搜索咖啡、茶饮'
            value={keyword}
            onInput={e => setKeyword(e.detail.value)}
            onConfirm={handleSearch}
            focus
          />
          {keyword && <Text className='clear-btn' onClick={() => { setKeyword(''); setResults([]); setSearched(false); }}>✕</Text>}
        </View>
        <Text className='cancel-btn' onClick={() => Taro.navigateBack()}>取消</Text>
      </View>

      {/* 搜索结果 */}
      {searched && (
        <View className='search-results'>
          {results.map((product: any) => (
            <View className='result-item' key={product.id}
              onClick={() => Taro.switchTab({ url: '/pages/menu/index' })}>
              <View className='result-img'>
                <Text className='img-placeholder'>☕</Text>
              </View>
              <View className='result-info'>
                <Text className='result-name'>{product.name}</Text>
                <Text className='result-desc'>{product.description || '暂无描述'}</Text>
                <Text className='result-price'>¥{product.basePrice}</Text>
              </View>
            </View>
          ))}
          {results.length === 0 && (
            <View className='no-result'>
              <Text>未找到相关商品</Text>
            </View>
          )}
        </View>
      )}

      {/* 热门搜索 */}
      {!searched && (
        <View className='hot-section'>
          <Text className='hot-title'>🔥 热门搜索</Text>
          <View className='hot-tags'>
            {hotKeywords.map(kw => (
              <View className='hot-tag' key={kw} onClick={() => { setKeyword(kw); }}>
                <Text>{kw}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}
