import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth';
import MainLayout from './layouts/MainLayout';
import Login from './pages/login';
import Dashboard from './pages/dashboard';
import ProductList from './pages/product/list';
import ProductEdit from './pages/product/edit';
import OrderList from './pages/order/list';
import OrderDetail from './pages/order/detail';
import CouponManage from './pages/marketing/coupon';
import MemberManage from './pages/marketing/member';
import MemberDetail from './pages/marketing/member-detail';
import StoreList from './pages/store/list';
import StoreEdit from './pages/store/edit';
import BrandList from './pages/brand/list';
import BrandEdit from './pages/brand/edit';
import RoleManage from './pages/system/role';
import UserManage from './pages/system/user';
import LogList from './pages/system/log';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token);
  return token ? <>{children}</> : <Navigate to='/login' />;
}

export default function App() {
  return (
    <Routes>
      <Route path='/login' element={<Login />} />
      <Route path='/' element={<PrivateRoute><MainLayout /></PrivateRoute>}>
        <Route index element={<Navigate to='/dashboard' replace />} />
        <Route path='dashboard' element={<Dashboard />} />
        <Route path='product' element={<ProductList />} />
        <Route path='product/create' element={<ProductEdit />} />
        <Route path='product/edit/:id' element={<ProductEdit />} />
        <Route path='order' element={<OrderList />} />
        <Route path='order/:id' element={<OrderDetail />} />
        <Route path='marketing/coupon' element={<CouponManage />} />
        <Route path='marketing/member' element={<MemberManage />} />
        <Route path='marketing/member/:id' element={<MemberDetail />} />
        <Route path='store' element={<StoreList />} />
        <Route path='store/create' element={<StoreEdit />} />
        <Route path='store/edit/:id' element={<StoreEdit />} />
        <Route path='brand' element={<BrandList />} />
        <Route path='brand/edit/:id' element={<BrandEdit />} />
        <Route path='system/role' element={<RoleManage />} />
        <Route path='system/user' element={<UserManage />} />
        <Route path='system/log' element={<LogList />} />
      </Route>
    </Routes>
  );
}
