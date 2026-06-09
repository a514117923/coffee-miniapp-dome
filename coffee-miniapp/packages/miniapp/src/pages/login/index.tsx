import { View, Text, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useRef } from 'react';
import { wxLogin, phoneLogin, sendSmsCode, smsLogin } from '../../services/api';
import { http } from '../../services/request';
import { useAppStore } from '../../store';
import './index.scss';

/** 登录模式: wechat | password | sms */
type LoginMode = 'wechat' | 'password' | 'sms';

export default function Login() {
  const { setToken, setUserInfo } = useAppStore();
  const [mode, setMode] = useState<LoginMode>('wechat');

  // 手机号密码登录表单
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // 验证码登录表单
  const [smsPhone, setSmsPhone] = useState('');
  const [code, setCode] = useState('');

  // 验证码倒计时
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<any>(null);

  /** 登录成功后的统一处理 */
  const onLoginSuccess = (res: any) => {
    http.setToken(res.token);
    setToken(res.token);
    setUserInfo(res.user);
    Taro.switchTab({ url: '/pages/home/index' });
  };

  /** 微信一键登录 */
  const handleWxLogin = async () => {
    try {
      const res: any = await wxLogin('mock_code_' + Date.now());
      onLoginSuccess(res);
    } catch (e) {
      Taro.showToast({ title: '登录失败', icon: 'none' });
    }
  };

  /** 手机号密码登录 */
  const handlePhoneLogin = async () => {
    if (!phone.trim()) {
      Taro.showToast({ title: '请输入手机号', icon: 'none' });
      return;
    }
    if (!password.trim()) {
      Taro.showToast({ title: '请输入密码', icon: 'none' });
      return;
    }
    try {
      const res: any = await phoneLogin(phone.trim(), password);
      onLoginSuccess(res);
    } catch (e: any) {
      // 错误已由 request.ts 统一 toast
    }
  };

  /** 发送验证码 */
  const handleSendCode = async () => {
    if (!smsPhone.trim()) {
      Taro.showToast({ title: '请输入手机号', icon: 'none' });
      return;
    }
    try {
      await sendSmsCode(smsPhone.trim());
      Taro.showToast({ title: '验证码已发送', icon: 'success' });

      // 开始倒计时
      setCountdown(60);
      timerRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (e: any) {
      // 错误已由 request.ts 统一 toast
    }
  };

  /** 验证码登录 */
  const handleSmsLogin = async () => {
    if (!smsPhone.trim()) {
      Taro.showToast({ title: '请输入手机号', icon: 'none' });
      return;
    }
    if (!code.trim()) {
      Taro.showToast({ title: '请输入验证码', icon: 'none' });
      return;
    }
    try {
      const res: any = await smsLogin(smsPhone.trim(), code.trim());
      onLoginSuccess(res);
    } catch (e: any) {
      // 错误已由 request.ts 统一 toast
    }
  };

  return (
    <View className='login-page'>
      <View className='login-logo'>☕</View>
      <Text className='login-title'>CoffeeNow</Text>

      {/* 登录模式切换 */}
      <View className='login-tabs'>
        <Text className={`login-tab ${mode === 'wechat' ? 'active' : ''}`} onClick={() => setMode('wechat')}>微信登录</Text>
        <Text className={`login-tab ${mode === 'password' ? 'active' : ''}`} onClick={() => setMode('password')}>密码登录</Text>
        <Text className={`login-tab ${mode === 'sms' ? 'active' : ''}`} onClick={() => setMode('sms')}>验证码登录</Text>
      </View>

      {/* 微信登录 */}
      {mode === 'wechat' && (
        <View className='login-btn' onClick={handleWxLogin}>
          <Text className='login-btn-text'>微信一键登录</Text>
        </View>
      )}

      {/* 手机号密码登录 */}
      {mode === 'password' && (
        <View className='login-form'>
          <View className='form-field'>
            <Input
              className='form-input'
              placeholder='请输入手机号'
              type='number'
              maxlength={11}
              value={phone}
              onInput={e => setPhone(e.detail.value)}
            />
          </View>
          <View className='form-field'>
            <Input
              className='form-input'
              placeholder='请输入密码'
              password
              value={password}
              onInput={e => setPassword(e.detail.value)}
            />
          </View>
          <View className='login-btn' onClick={handlePhoneLogin}>
            <Text className='login-btn-text'>登 录</Text>
          </View>
          <Text className='login-hint'>未注册手机号将自动创建账号</Text>
        </View>
      )}

      {/* 验证码登录 */}
      {mode === 'sms' && (
        <View className='login-form'>
          <View className='form-field'>
            <Input
              className='form-input'
              placeholder='请输入手机号'
              type='number'
              maxlength={11}
              value={smsPhone}
              onInput={e => setSmsPhone(e.detail.value)}
            />
          </View>
          <View className='form-field code-field'>
            <Input
              className='form-input'
              placeholder='请输入验证码'
              type='number'
              maxlength={6}
              value={code}
              onInput={e => setCode(e.detail.value)}
            />
            <Text
              className={`send-code-btn ${countdown > 0 ? 'disabled' : ''}`}
              onClick={countdown > 0 ? undefined : handleSendCode}
            >
              {countdown > 0 ? `${countdown}s` : '获取验证码'}
            </Text>
          </View>
          <View className='login-btn' onClick={handleSmsLogin}>
            <Text className='login-btn-text'>登 录</Text>
          </View>
          <Text className='login-hint'>模拟模式：验证码为 123456</Text>
        </View>
      )}
    </View>
  );
}
