import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState } from 'react';
import { createAddress, updateAddress } from '../../services/api';
import './index.scss';

export default function AddressEdit() {
  const params = Taro.getCurrentInstance().router?.params as any;
  const [form, setForm] = useState({
    name: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    detail: '',
    isDefault: false,
  });

  const handleChange = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!form.name || !form.phone || !form.detail) {
      Taro.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }
    try {
      if (params.id) {
        await updateAddress(Number(params.id), form);
      } else {
        await createAddress(form);
      }
      Taro.showToast({ title: '保存成功', icon: 'success' });
      setTimeout(() => Taro.navigateBack(), 1500);
    } catch (e: any) {
      Taro.showToast({ title: e.message || '保存失败', icon: 'none' });
    }
  };

  return (
    <View className='address-edit-page'>
      <View className='form-section'>
        <View className='form-item'>
          <Text className='form-label'>收货人</Text>
          <View className='form-input'>
            <input placeholder='请输入姓名' value={form.name} onInput={e => handleChange('name', e.detail.value)} />
          </View>
        </View>
        <View className='form-item'>
          <Text className='form-label'>手机号</Text>
          <View className='form-input'>
            <input placeholder='请输入手机号' type='number' value={form.phone} onInput={e => handleChange('phone', e.detail.value)} />
          </View>
        </View>
        <View className='form-item'>
          <Text className='form-label'>省/市/区</Text>
          <View className='form-input'>
            <input placeholder='如：北京市 朝阳区' value={`${form.province}${form.city}${form.district}`}
              onInput={e => {
                const parts = e.detail.value.split(/\s+/);
                handleChange('province', parts[0] || '');
                handleChange('city', parts[1] || '');
                handleChange('district', parts[2] || '');
              }} />
          </View>
        </View>
        <View className='form-item'>
          <Text className='form-label'>详细地址</Text>
          <View className='form-input'>
            <textarea placeholder='街道、楼牌号等' value={form.detail} onInput={e => handleChange('detail', e.detail.value)} />
          </View>
        </View>
        <View className='form-item switch-row'>
          <Text className='form-label'>设为默认地址</Text>
          <View className={`switch ${form.isDefault ? 'on' : ''}`} onClick={() => handleChange('isDefault', !form.isDefault)}>
            <View className='switch-dot' />
          </View>
        </View>
      </View>

      <View className='save-btn' onClick={handleSave}>
        <Text className='save-btn-text'>保存地址</Text>
      </View>
    </View>
  );
}
