import { create } from 'zustand';

interface CartItem {
  productId: number;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  specs: any[];
}

interface AppState {
  // 用户
  token: string;
  userInfo: any;
  setToken: (token: string) => void;
  setUserInfo: (info: any) => void;
  logout: () => void;

  // 购物车
  cartItems: CartItem[];
  cartStoreId: number | null;
  cartStoreName: string;
  addToCart: (item: CartItem, storeId: number, storeName: string) => void;
  removeFromCart: (index: number) => void;
  updateQuantity: (index: number, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;

  // 当前门店
  currentStore: any;
  setCurrentStore: (store: any) => void;

  // 配送方式
  deliveryType: 'PICKUP' | 'DELIVERY';
  setDeliveryType: (type: 'PICKUP' | 'DELIVERY') => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // 用户
  token: '',
  userInfo: null,
  setToken: (token) => set({ token }),
  setUserInfo: (userInfo) => set({ userInfo }),
  logout: () => set({ token: '', userInfo: null }),

  // 购物车
  cartItems: [],
  cartStoreId: null,
  cartStoreName: '',
  addToCart: (item, storeId, storeName) => {
    const { cartItems, cartStoreId } = get();
    // 如果换门店，清空购物车
    if (cartStoreId && cartStoreId !== storeId) {
      set({ cartItems: [item], cartStoreId: storeId, cartStoreName: storeName });
      return;
    }
    // 检查是否已有相同商品+规格
    const existIndex = cartItems.findIndex(
      (ci) => ci.productId === item.productId && JSON.stringify(ci.specs) === JSON.stringify(item.specs),
    );
    if (existIndex >= 0) {
      const newItems = [...cartItems];
      newItems[existIndex].quantity += item.quantity;
      set({ cartItems: newItems, cartStoreId: storeId, cartStoreName: storeName });
    } else {
      set({ cartItems: [...cartItems, item], cartStoreId: storeId, cartStoreName: storeName });
    }
  },
  removeFromCart: (index) => {
    const { cartItems } = get();
    const newItems = cartItems.filter((_, i) => i !== index);
    set({ cartItems: newItems, cartStoreId: newItems.length ? get().cartStoreId : null });
  },
  updateQuantity: (index, quantity) => {
    const { cartItems } = get();
    if (quantity <= 0) {
      set({ cartItems: cartItems.filter((_, i) => i !== index) });
    } else {
      const newItems = [...cartItems];
      newItems[index] = { ...newItems[index], quantity };
      set({ cartItems: newItems });
    }
  },
  clearCart: () => set({ cartItems: [], cartStoreId: null, cartStoreName: '' }),
  getCartTotal: () => {
    return get().cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  },
  getCartCount: () => {
    return get().cartItems.reduce((sum, item) => sum + item.quantity, 0);
  },

  // 当前门店
  currentStore: null,
  setCurrentStore: (store) => {
    const { currentStore, cartItems } = get();
    // 切换到不同门店时清空购物车
    if (currentStore && store && currentStore.id !== store.id && cartItems.length > 0) {
      set({
        currentStore: store,
        cartStoreId: store.id ?? null,
        cartStoreName: store.name ?? '',
        cartItems: [],
      });
    } else {
      set({
        currentStore: store,
        cartStoreId: store?.id ?? null,
        cartStoreName: store?.name ?? '',
      });
    }
  },

  // 配送方式
  deliveryType: 'PICKUP',
  setDeliveryType: (type) => set({ deliveryType: type }),
}));
