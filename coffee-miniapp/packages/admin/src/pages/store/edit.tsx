import { useEffect, useState } from 'react';
import { Card, Form, Input, InputNumber, Switch, Button, message, Space, TimePicker } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { getStores, createStore, updateStore } from '../../services/api';

export default function StoreEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) loadStore();
  }, [id]);

  const loadStore = async () => {
    try {
      const data: any = await getStores();
      const list = data?.list || data || [];
      const store = list.find((s: any) => String(s.id) === String(id));
      if (store) form.setFieldsValue(store);
    } catch (e) { console.error(e); }
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        status: values.status ? 1 : 0,
        brandId: 1,
      };
      if (id) {
        await updateStore(Number(id), payload);
      } else {
        await createStore(payload);
      }
      message.success('保存成功');
      navigate('/store');
    } catch (e: any) {
      message.error(e.message || '保存失败');
    }
    setLoading(false);
  };

  return (
    <Card title={id ? '编辑门店' : '添加门店'}>
      <Form form={form} onFinish={onFinish} layout="vertical" style={{ maxWidth: 600 }}
        initialValues={{ status: true, sortOrder: 0 }}>
        <Form.Item name="name" label="门店名称" rules={[{ required: true, message: '请输入门店名称' }]}>
          <Input placeholder="如：万达广场店" />
        </Form.Item>
        <Form.Item name="address" label="门店地址" rules={[{ required: true, message: '请输入门店地址' }]}>
          <Input placeholder="详细地址" />
        </Form.Item>
        <Form.Item name="phone" label="联系电话">
          <Input placeholder="门店联系电话" />
        </Form.Item>
        <Form.Item name="businessHours" label="营业时间">
          <Input placeholder="如：08:00-22:00" />
        </Form.Item>
        <Form.Item name="latitude" label="纬度">
          <InputNumber style={{ width: '100%' }} step={0.000001} placeholder="如：39.908823" />
        </Form.Item>
        <Form.Item name="longitude" label="经度">
          <InputNumber style={{ width: '100%' }} step={0.000001} placeholder="如：116.397470" />
        </Form.Item>
        <Form.Item name="sortOrder" label="排序">
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="status" label="营业状态" valuePropName="checked">
          <Switch checkedChildren="营业中" unCheckedChildren="休息中" />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>保存</Button>
            <Button onClick={() => navigate('/store')}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}
