import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { wxLogin } from '../../services/api';
import { http } from '../../services/request';
import { useAppStore } from '../../store';
import './index.scss';

export default function Login() {
  const { setToken, setUserInfo } = useAppStore();

  const handleWxLogin = async () => {
    try {
      const res: any = await wxLogin('mock_code_' + Date.now());
      http.setToken(res.token);
      setToken(res.token);
      setUserInfo(res.user);
      Taro.switchTab({ url: '/pages/home/index' });
    } catch (e) {
      Taro.showToast({ title: '登录失败', icon: 'none' });
    }
  };

  return (
    <View className='login-page'>
      <View className='login-logo'>☕</View>
      <Text className='login-title'>CoffeeNow</Text>
      <View className='login-btn' onClick={handleWxLogin}>
        <Text className='login-btn-text'>微信一键登录</Text>
      </View>
    </View>
  );
}
