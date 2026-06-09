import { http } from './request';

// 认证
export const wxLogin = (code: string, brandId: string = '1') =>
  http.post('/v1/auth/wx-login', { code, brandId });
export const phoneLogin = (phone: string, password: string, brandId: string = '1') =>
  http.post('/v1/auth/phone-login', { phone, password, brandId });
export const sendSmsCode = (phone: string) =>
  http.post('/v1/auth/send-code', { phone });
export const smsLogin = (phone: string, code: string, brandId: string = '1') =>
  http.post('/v1/auth/sms-login', { phone, code, brandId });

// 商品
export const getProducts = () => http.get('/v1/products');
export const getProductDetail = (id: string) => http.get(`/v1/products/${id}`);
export const searchProducts = (keyword: string) => http.get('/v1/products/search', { keyword });

// 订单
export const createOrder = (data: any) => http.post('/v1/orders', data);
export const getUserOrders = (status?: number, page?: number) => {
  const params: Record<string, any> = {};
  if (status !== undefined && status !== null) params.status = status;
  if (page !== undefined && page !== null) params.page = page;
  return http.get('/v1/orders', params);
};
export const getOrderDetail = (id: string) => http.get(`/v1/orders/${id}`);
export const cancelOrder = (id: string) => http.put(`/v1/orders/${id}/cancel`);

// 用户
export const getUserProfile = () => http.get('/v1/user/profile');
export const updateUserProfile = (data: any) => http.put('/v1/user/profile', data);
export const getAddresses = () => http.get('/v1/user/addresses');
export const getAddressById = (id: number) => http.get(`/v1/user/addresses/${id}`);
export const createAddress = (data: any) => http.post('/v1/user/addresses', data);
export const updateAddress = (id: number, data: any) => http.put(`/v1/user/addresses/${id}`, data);
export const deleteAddress = (id: number) => http.delete(`/v1/user/addresses/${id}`);
export const getWallet = () => http.get('/v1/user/wallet');
export const addFavorite = (productId: number) => http.post(`/v1/user/favorites/${productId}`);
export const removeFavorite = (productId: number) => http.delete(`/v1/user/favorites/${productId}`);
export const getFavorites = (page?: number) => http.get('/v1/user/favorites', { page });

// 门店
export const getNearbyStores = (lat?: number, lng?: number) =>
  http.get('/v1/stores/nearby', { lat, lng });
export const getStoreDetail = (id: string) => http.get(`/v1/stores/${id}`);

// 营销
export const getAvailableCoupons = () => http.get('/v1/marketing/coupons');
export const getMyCoupons = (status?: string) => http.get('/v1/marketing/coupons/mine', { status });
export const claimCoupon = (couponId: number) => http.post('/v1/marketing/coupons/claim', { couponId });
export const createRecharge = (amount: number) => http.post('/v1/marketing/recharge', { amount });
export const getRechargeRecords = (page?: number) => http.get('/v1/marketing/recharge/records', { page });

// 支付
export const createPayment = (data: any) => http.post('/v1/payments/create', data);
export const balancePay = (data: any) => http.post('/v1/payments/balance-pay', data);

// 配送
export const calculateDeliveryFee = (data: any) => http.post('/v1/delivery/calculate-fee', data);
