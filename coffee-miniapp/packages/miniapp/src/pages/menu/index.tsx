import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { getProducts } from '../../services/api';
import { useAppStore } from '../../store';
import './index.scss';

export default function Menu() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<number>(0);
  const [showSpecPopup, setShowSpecPopup] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedSpecs, setSelectedSpecs] = useState<Record<string, number>>({});
  const { cartItems, addToCart, cartStoreId, cartStoreName, getCartTotal, getCartCount, updateQuantity, removeFromCart } = useAppStore();
  const [showCartPopup, setShowCartPopup] = useState(false);

  useDidShow(() => {
    loadProducts();
  });

  const loadProducts = async () => {
    try {
      const data = await getProducts();
      if (Array.isArray(data)) {
        // API 返回「分类→商品」嵌套结构: [{id, name, products:[...]}]
        // 按 id 去重，防止 API 返回重复分类导致左侧导航重复渲染
        const uniqueCategories = [...new Map(data.map((cat: any) => [cat.id, cat])).values()];
        setCategories(uniqueCategories);
        // 将嵌套商品展开为扁平列表，并记录所属分类
        const seen = new Set<number>();
        const flatProducts: any[] = [];
        uniqueCategories.forEach((cat: any) => {
          if (cat.products && Array.isArray(cat.products)) {
            cat.products.forEach((p: any) => {
              if (!seen.has(p.id)) {
                seen.add(p.id);
                flatProducts.push({ ...p, _categoryId: cat.id });
              }
            });
          }
        });
        setProducts(flatProducts);
        if (uniqueCategories.length > 0) setActiveCategory(uniqueCategories[0].id);
      }
    } catch (e) {
      console.error('加载商品失败', e);
    }
  };

  const handleAddToCart = (product: any) => {
    setSelectedProduct(product);
    setSelectedSpecs({});
    setShowSpecPopup(true);
  };

  const toggleSpecOption = (specId: string, optionId: number) => {
    setSelectedSpecs(prev => ({ ...prev, [specId]: optionId }));
  };

  const confirmAdd = () => {
    if (selectedProduct) {
      // 计算规格加价和快照
      let extraPrice = 0;
      const specSnapshot: any[] = [];
      (selectedProduct.specs || []).forEach((spec: any) => {
        if (spec.isRequired || selectedSpecs[spec.id] !== undefined) {
          const optId = selectedSpecs[spec.id];
          if (optId !== undefined) {
            const opt = (spec.options || []).find((o: any) => o.id === optId);
            if (opt) {
              extraPrice += Number(opt.extraPrice || 0);
              specSnapshot.push({ specId: String(spec.id), specName: spec.name, optionId: String(opt.id), name: opt.name, extraPrice: Number(opt.extraPrice || 0) });
            }
          }
        }
      });

      addToCart(
        {
          productId: Number(selectedProduct.id),
          productName: selectedProduct.name,
          productImage: selectedProduct.imageUrl,
          quantity: 1,
          unitPrice: Number(selectedProduct.basePrice) + extraPrice,
          specs: specSnapshot.map(s => ({ specId: s.specId, optionId: s.optionId, name: s.name })),
        },
        cartStoreId || 1,
        cartStoreName || '默认门店',
      );
      setShowSpecPopup(false);
      Taro.showToast({ title: '已加入购物车', icon: 'success' });
    }
  };

  const filteredProducts = products.filter((p: any) => p._categoryId === activeCategory);
  const cartTotal = getCartTotal();
  const cartCount = getCartCount();

  return (
    <View className='menu-page'>
      {/* 顶部门店信息 */}
      <View className='menu-header' onClick={() => Taro.navigateTo({ url: '/pages/store-list/index' })}>
        <Text className='store-label'>{cartStoreName || '选择门店'}</Text>
        <Text className='store-arrow'>▼</Text>
      </View>

      <View className='menu-body'>
        {/* 左侧分类 */}
        <ScrollView className='category-sidebar' scrollY>
          {categories.map((cat: any) => (
            <View
              key={cat.id}
              className={`category-item ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <Text className='category-name'>{cat.name}</Text>
            </View>
          ))}
        </ScrollView>

        {/* 右侧商品列表 */}
        <ScrollView className='product-list' scrollY>
          {filteredProducts.map((product: any) => (
            <View className='product-item' key={product.id}>
              <Image className='product-img' src={product.imageUrl} mode='aspectFill' />
              <View className='product-detail'>
                <Text className='product-name'>{product.name}</Text>
                {product.description && <Text className='product-desc'>{product.description}</Text>}
                <View className='product-bottom'>
                  <Text className='product-price'>¥{product.basePrice}</Text>
                  <View className='add-btn' onClick={() => handleAddToCart(product)}>
                    <Text className='add-icon'>+</Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
          {filteredProducts.length === 0 && (
            <View className='empty-state'>
              <Text>暂无商品</Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* 悬浮购物车弹窗 */}
      {showCartPopup && cartCount > 0 && (
        <View className='cart-overlay' onClick={() => setShowCartPopup(false)}>
          <View className='cart-popup' onClick={(e) => e.stopPropagation()}>
            <View className='cart-popup-header'>
              <Text className='cart-popup-title'>已选商品</Text>
              <Text className='cart-popup-close' onClick={() => setShowCartPopup(false)}>✕</Text>
            </View>
            <View className='cart-popup-body'>
              {cartItems.map((item, index) => (
                <View className='popup-cart-item' key={`${item.productId}-${index}`}>
                  <View className='popup-item-info'>
                    <Text className='popup-item-name'>{item.productName}</Text>
                    {item.specs && item.specs.length > 0 && (
                      <Text className='popup-item-specs'>{item.specs.map((s: any) => s.name).join('/')}</Text>
                    )}
                    <Text className='popup-item-price'>¥{item.unitPrice.toFixed(2)}</Text>
                  </View>
                  <View className='popup-qty-control'>
                    <View className='popup-qty-btn' onClick={() => updateQuantity(index, item.quantity - 1)}>
                      <Text>-</Text>
                    </View>
                    <Text className='popup-qty-num'>{item.quantity}</Text>
                    <View className='popup-qty-btn' onClick={() => updateQuantity(index, item.quantity + 1)}>
                      <Text>+</Text>
                    </View>
                  </View>
                  <View className='popup-delete-btn' onClick={() => removeFromCart(index)}>
                    <Text>✕</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* 购物车栏 */}
      {cartCount > 0 && (
        <View className='cart-bar'>
          <View className='cart-info' onClick={() => setShowCartPopup(!showCartPopup)}>
            <View className='cart-icon-wrap'>
              <Text className='cart-icon'>🛒</Text>
              <Text className='cart-badge'>{cartCount}</Text>
            </View>
            <Text className='cart-total'>¥{cartTotal.toFixed(2)}</Text>
          </View>
          <View className='cart-submit' onClick={() => Taro.navigateTo({ url: '/pages/cart/index' })}>
            <Text className='submit-text'>去结算</Text>
          </View>
        </View>
      )}

      {/* 规格弹窗 */}
      {showSpecPopup && selectedProduct && (
        <View className='spec-overlay' onClick={() => setShowSpecPopup(false)}>
          <View className='spec-popup' onClick={(e) => e.stopPropagation()}>
            <View className='spec-header'>
              <Image className='spec-image' src={selectedProduct.imageUrl} mode='aspectFill' />
              <View className='spec-info'>
                <Text className='spec-name'>{selectedProduct.name}</Text>
                <Text className='spec-price'>¥{selectedProduct.basePrice}</Text>
              </View>
              <Text className='spec-close' onClick={() => setShowSpecPopup(false)}>✕</Text>
            </View>
            <View className='spec-body'>
              <Text className='spec-tip'>选择规格</Text>
              {selectedProduct.specs && selectedProduct.specs.map((spec: any) => (
                <View className='spec-group' key={spec.id}>
                  <Text className='spec-group-name'>{spec.name}</Text>
                  <View className='spec-options'>
                    {spec.options && spec.options.map((opt: any) => {
                      const isSelected = selectedSpecs[spec.id] === opt.id;
                      return (
                        <View
                          className={`spec-option ${isSelected ? 'selected' : ''}`}
                          key={opt.id}
                          onClick={() => toggleSpecOption(String(spec.id), opt.id)}
                        >
                          <Text>{opt.name}{opt.extraPrice > 0 ? ` +¥${opt.extraPrice}` : ''}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              ))}
            </View>
            <View className='spec-footer'>
              <View className='spec-add-btn btn-primary' onClick={confirmAdd}>
                <Text className='spec-add-text'>加入购物车</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
