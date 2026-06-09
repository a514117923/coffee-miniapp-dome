import { View, Text, Input, Textarea } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { createAddress, updateAddress, getAddressById } from '../../services/api';
import './index.scss';

export default function AddressEdit() {
  const params = Taro.getCurrentInstance().router?.params as any;
  const [form, setForm] = useState({
    contactName: '',
    contactPhone: '',
    provinceName: '',
    cityName: '',
    districtName: '',
    detailAddress: '',
    isDefault: false,
  });
  const [loading, setLoading] = useState(false);

  // 编辑模式：加载已有地址数据
  useDidShow(() => {
    if (params.id) {
      loadAddressData(Number(params.id));
    }
  });

  const loadAddressData = async (id: number) => {
    try {
      setLoading(true);
      const addr: any = await getAddressById(id);
      if (addr) {
        setForm({
          contactName: addr.name || '',
          contactPhone: addr.phone || '',
          provinceName: addr.province || '',
          cityName: addr.city || '',
          districtName: addr.district || '',
          detailAddress: addr.detail || '',
          isDefault: addr.isDefault || false,
        });
      }
    } catch (e) {
      console.error('加载地址失败', e);
      Taro.showToast({ title: '加载地址失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!form.contactName || !form.contactPhone || !form.detailAddress) {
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
            <Input placeholder='请输入姓名' value={form.contactName} onInput={e => handleChange('contactName', e.detail.value)} />
          </View>
        </View>
        <View className='form-item'>
          <Text className='form-label'>手机号</Text>
          <View className='form-input'>
            <Input placeholder='请输入手机号' type='number' value={form.contactPhone} onInput={e => handleChange('contactPhone', e.detail.value)} />
          </View>
        </View>
        <View className='form-item'>
          <Text className='form-label'>省/市/区</Text>
          <View className='form-input'>
            <Input placeholder='如：北京市 朝阳区' value={`${form.provinceName}${form.cityName}${form.districtName}`}
              onInput={e => {
                const parts = e.detail.value.split(/\s+/);
                handleChange('provinceName', parts[0] || '');
                handleChange('cityName', parts[1] || '');
                handleChange('districtName', parts[2] || '');
              }} />
          </View>
        </View>
        <View className='form-item'>
          <Text className='form-label'>详细地址</Text>
          <View className='form-input'>
            <Textarea placeholder='街道、楼牌号等' value={form.detailAddress} onInput={e => handleChange('detailAddress', e.detail.value)} />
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
        <Text className='save-btn-text'>{loading ? '加载中...' : '保存地址'}</Text>
      </View>
    </View>
  );
}
