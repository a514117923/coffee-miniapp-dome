import { useEffect, useState } from 'react';
import { Card, Form, Input, InputNumber, Switch, Button, message, Space, Tabs, Divider } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { getBrandDetail, createBrand, updateBrand, updateBrandConfig } from '../../services/api';

export default function BrandEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [configForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    if (id) loadBrand();
  }, [id]);

  const loadBrand = async () => {
    try {
      const data: any = await getBrandDetail(Number(id));
      if (data) {
        form.setFieldsValue({
          name: data.name,
          logo: data.logo,
          description: data.description,
          status: data.status === 1,
          sortOrder: data.sortOrder,
        });
        if (data.config) {
          configForm.setFieldsValue({
            wechatPayMchId: data.config.wechatPayMchId || '',
            wechatPayApiKey: data.config.wechatPayApiKey || '',
            alipayAppId: data.config.alipayAppId || '',
            alipayPrivateKey: data.config.alipayPrivateKey || '',
            meituanAppKey: data.config.meituanAppKey || '',
            meituanAppSecret: data.config.meituanAppSecret || '',
            feieUser: data.config.feieUser || '',
            feieUkey: data.config.feieUkey || '',
            ossAccessKeyId: data.config.ossAccessKeyId || '',
            ossAccessKeySecret: data.config.ossAccessKeySecret || '',
            ossBucket: data.config.ossBucket || '',
            ossEndpoint: data.config.ossEndpoint || '',
            smsAccessKeyId: data.config.smsAccessKeyId || '',
            smsAccessKeySecret: data.config.smsAccessKeySecret || '',
            smsSignName: data.config.smsSignName || '',
            smsTemplateCode: data.config.smsTemplateCode || '',
          });
        }
      }
    } catch (e) { console.error(e); }
  };

  const handleSaveBasic = async (values: any) => {
    setLoading(true);
    try {
      const payload = { ...values, status: values.status ? 1 : 0 };
      if (id) {
        await updateBrand(Number(id), payload);
      } else {
        await createBrand(payload);
      }
      message.success('保存成功');
      if (!id) navigate('/brand');
    } catch (e: any) {
      message.error(e.message || '保存失败');
    }
    setLoading(false);
  };

  const handleSaveConfig = async (values: any) => {
    if (!id) { message.warning('请先保存品牌基本信息'); return; }
    setLoading(true);
    try {
      await updateBrandConfig(Number(id), values);
      message.success('配置保存成功');
    } catch (e: any) {
      message.error(e.message || '保存失败');
    }
    setLoading(false);
  };

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>{id ? '编辑品牌' : '添加品牌'}</h2>
        <Button onClick={() => navigate('/brand')}>返回列表</Button>
      </div>

      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={[
          {
            key: 'basic',
            label: '基本信息',
            children: (
              <Form form={form} onFinish={handleSaveBasic} layout="vertical" style={{ maxWidth: 600 }}
                initialValues={{ status: true, sortOrder: 0 }}>
                <Form.Item name="name" label="品牌名称" rules={[{ required: true, message: '请输入品牌名称' }]}>
                  <Input placeholder="如：CoffeeNow" />
                </Form.Item>
                <Form.Item name="logo" label="品牌Logo URL">
                  <Input placeholder="Logo 图片地址" />
                </Form.Item>
                <Form.Item name="description" label="品牌描述">
                  <Input.TextArea rows={3} placeholder="品牌介绍" />
                </Form.Item>
                <Form.Item name="sortOrder" label="排序">
                  <InputNumber min={0} style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item name="status" label="状态" valuePropName="checked">
                  <Switch checkedChildren="启用" unCheckedChildren="禁用" />
                </Form.Item>
                <Form.Item>
                  <Space>
                    <Button type="primary" htmlType="submit" loading={loading}>保存</Button>
                    <Button onClick={() => navigate('/brand')}>取消</Button>
                  </Space>
                </Form.Item>
              </Form>
            ),
          },
          ...(id ? [{
            key: 'payment',
            label: '支付配置',
            children: (
              <Form form={configForm} onFinish={handleSaveConfig} layout="vertical" style={{ maxWidth: 600 }}>
                <Divider orientation="left">微信支付</Divider>
                <Form.Item name="wechatPayMchId" label="商户号 MchID"><Input /></Form.Item>
                <Form.Item name="wechatPayApiKey" label="API密钥"><Input.Password /></Form.Item>
                <Divider orientation="left">支付宝</Divider>
                <Form.Item name="alipayAppId" label="AppID"><Input /></Form.Item>
                <Form.Item name="alipayPrivateKey" label="应用私钥"><Input.TextArea rows={2} /></Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={loading}>保存配置</Button>
                </Form.Item>
              </Form>
            ),
          }, {
            key: 'delivery',
            label: '配送/打印配置',
            children: (
              <Form form={configForm} onFinish={handleSaveConfig} layout="vertical" style={{ maxWidth: 600 }}>
                <Divider orientation="left">美团配送</Divider>
                <Form.Item name="meituanAppKey" label="AppKey"><Input /></Form.Item>
                <Form.Item name="meituanAppSecret" label="AppSecret"><Input.Password /></Form.Item>
                <Divider orientation="left">飞鹅打印机</Divider>
                <Form.Item name="feieUser" label="用户名"><Input /></Form.Item>
                <Form.Item name="feieUkey" label="UKEY"><Input.Password /></Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={loading}>保存配置</Button>
                </Form.Item>
              </Form>
            ),
          }, {
            key: 'thirdparty',
            label: '第三方配置',
            children: (
              <Form form={configForm} onFinish={handleSaveConfig} layout="vertical" style={{ maxWidth: 600 }}>
                <Divider orientation="left">阿里云 OSS</Divider>
                <Form.Item name="ossAccessKeyId" label="AccessKey ID"><Input /></Form.Item>
                <Form.Item name="ossAccessKeySecret" label="AccessKey Secret"><Input.Password /></Form.Item>
                <Form.Item name="ossBucket" label="Bucket"><Input /></Form.Item>
                <Form.Item name="ossEndpoint" label="Endpoint"><Input /></Form.Item>
                <Divider orientation="left">阿里云短信</Divider>
                <Form.Item name="smsAccessKeyId" label="AccessKey ID"><Input /></Form.Item>
                <Form.Item name="smsAccessKeySecret" label="AccessKey Secret"><Input.Password /></Form.Item>
                <Form.Item name="smsSignName" label="签名"><Input /></Form.Item>
                <Form.Item name="smsTemplateCode" label="模板Code"><Input /></Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={loading}>保存配置</Button>
                </Form.Item>
              </Form>
            ),
          }] : []),
        ]} />
      </Card>
    </div>
  );
}
