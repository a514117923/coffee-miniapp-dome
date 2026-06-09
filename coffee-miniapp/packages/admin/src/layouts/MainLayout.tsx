import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown } from 'antd';
import {
  DashboardOutlined,
  ShoppingOutlined,
  OrderedListOutlined,
  TagOutlined,
  ShopOutlined,
  CrownOutlined,
  SettingOutlined,
  LogoutOutlined,
  UserOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../store/auth';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '数据看板' },
  { key: '/product', icon: <ShoppingOutlined />, label: '商品管理' },
  { key: '/order', icon: <OrderedListOutlined />, label: '订单管理' },
  {
    key: '/marketing',
    icon: <TagOutlined />,
    label: '营销管理',
    children: [
      { key: '/marketing/coupon', label: '优惠券管理' },
      { key: '/marketing/member', icon: <TeamOutlined />, label: '会员管理' },
    ],
  },
  { key: '/store', icon: <ShopOutlined />, label: '门店管理' },
  { key: '/brand', icon: <CrownOutlined />, label: '品牌管理' },
  {
    key: '/system',
    icon: <SettingOutlined />,
    label: '系统设置',
    children: [
      { key: '/system/role', label: '角色权限' },
      { key: '/system/user', label: '管理员' },
      { key: '/system/log', label: '操作日志' },
    ],
  },
];

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo, logout } = useAuthStore();

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const selectedKeys = [location.pathname];
  const openKeys = ['/system', '/marketing'];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={220} theme='dark'>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 20, fontWeight: 700 }}>
          ☕ CoffeeNow
        </div>
        <Menu
          theme='dark'
          mode='inline'
          selectedKeys={selectedKeys}
          defaultOpenKeys={openKeys}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <Dropdown menu={{ items: [{ key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout }] }}>
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar icon={<UserOutlined />} />
              <span>{userInfo?.realName || userInfo?.username || '管理员'}</span>
            </div>
          </Dropdown>
        </Header>
        <Content style={{ margin: 24, padding: 24, background: '#f5f5f5', minHeight: 360 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
