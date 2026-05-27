import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { adminLogin } from '../../services/api';
import { useAuthStore } from '../../store/auth';

export default function Login() {
  const navigate = useNavigate();
  const { setToken, setUserInfo } = useAuthStore();

  const onFinish = async (values: any) => {
    try {
      const res: any = await adminLogin({ ...values, brandId: '1' });
      setToken(res.token);
      setUserInfo(res.user);
      message.success('登录成功');
      navigate('/dashboard');
    } catch (e: any) {
      message.error(e.message || '登录失败');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0D47A1, #1565C0)' }}>
      <Card style={{ width: 400, borderRadius: 12 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, color: '#0D47A1' }}>☕ CoffeeNow 管理后台</h1>
          <p style={{ color: '#999' }}>请使用管理员账号登录</p>
        </div>
        <Form onFinish={onFinish} initialValues={{ username: 'admin', password: 'admin123' }}>
          <Form.Item name='username' rules={[{ required: true, message: '请输入用户名' }]}>
            <Input prefix={<UserOutlined />} placeholder='用户名' size='large' />
          </Form.Item>
          <Form.Item name='password' rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder='密码' size='large' />
          </Form.Item>
          <Form.Item>
            <Button type='primary' htmlType='submit' block size='large' style={{ background: '#0D47A1' }}>登 录</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
