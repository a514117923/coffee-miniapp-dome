import request from './request';

// 认证
export const adminLogin = (data: { username: string; password: string; brandId: string }) =>
  request.post('/admin/auth/login', data);

// 看板
export const getDashboardOverview = () => request.get('/admin/dashboard/overview');
export const getOrderTrend = (days?: number) => request.get('/admin/dashboard/order-trend', { params: { days } });
export const getProductRanking = (limit?: number) => request.get('/admin/dashboard/product-ranking', { params: { limit } });

// 商品
export const getProducts = (params?: any) => request.get('/admin/products', { params });
export const createProduct = (data: any) => request.post('/admin/products', data);
export const updateProduct = (id: number, data: any) => request.put(`/admin/products/${id}`, data);
export const deleteProduct = (id: number) => request.delete(`/admin/products/${id}`);

// 分类
export const getCategories = () => request.get('/admin/categories');
export const createCategory = (data: any) => request.post('/admin/categories', data);

// 订单
export const getOrders = (params?: any) => request.get('/admin/orders', { params });
export const updateOrderStatus = (id: number, status: number) => request.put(`/admin/orders/${id}/status`, { status });

// 门店
export const getStores = (params?: any) => request.get('/admin/stores', { params });
export const createStore = (data: any) => request.post('/admin/stores', data);
export const updateStore = (id: number, data: any) => request.put(`/admin/stores/${id}`, data);

// 优惠券
export const getCoupons = (params?: any) => request.get('/admin/marketing/coupons', { params });
export const createCoupon = (data: any) => request.post('/admin/marketing/coupons', data);
export const deleteCoupon = (id: number) => request.delete(`/admin/marketing/coupons/${id}`);
export const getRechargeStats = () => request.get('/admin/marketing/recharge/stats');

// 会员
export const getMembers = (params?: any) => request.get('/admin/marketing/members', { params });
export const getMemberDetail = (id: string) => request.get(`/admin/marketing/members/${id}`);
export const updateMember = (id: string, data: any) => request.put(`/admin/marketing/members/${id}`, data);
export const updateMemberStatus = (id: string, status: number) => request.put(`/admin/marketing/members/${id}/status`, { status });
export const getMemberOrders = (id: string) => request.get(`/admin/marketing/members/${id}/orders`);

// 品牌
export const getBrands = (params?: any) => request.get('/admin/brand', { params });
export const getBrandDetail = (id: number) => request.get(`/admin/brand/${id}`);
export const createBrand = (data: any) => request.post('/admin/brand', data);
export const updateBrand = (id: number, data: any) => request.put(`/admin/brand/${id}`, data);
export const updateBrandConfig = (id: number, data: any) => request.put(`/admin/brand/${id}/config`, data);

// 系统
export const getAdminUsers = (params?: any) => request.get('/admin/system/admin-users', { params });
export const createAdminUser = (data: any) => request.post('/admin/system/admin-users', data);
export const getRoles = () => request.get('/admin/system/roles');
export const createRole = (data: any) => request.post('/admin/system/roles', data);
export const getLogs = (params?: any) => request.get('/admin/system/logs', { params });
