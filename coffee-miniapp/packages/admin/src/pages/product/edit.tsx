import { useEffect, useState } from 'react';
import { Card, Form, Input, InputNumber, Switch, Button, Select, message, Space, Divider, Row, Col } from 'antd';
import { PlusOutlined, MinusCircleOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { createProduct, updateProduct, getCategories, getProducts } from '../../services/api';

export default function ProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCategories();
    if (id) loadProduct();
  }, [id]);

  const loadCategories = async () => {
    try {
      const data: any = await getCategories();
      setCategories(Array.isArray(data) ? data : data?.list || []);
    } catch (e) { console.error(e); }
  };

  const loadProduct = async () => {
    try {
      const data: any = await getProducts();
      const list = data?.list || data || [];
      const product = list.find((p: any) => String(p.id) === String(id));
      if (product) {
        form.setFieldsValue({
          ...product,
          categoryId: product.categoryId,
          status: product.status === 1,
          specs: product.specs?.map((s: any) => ({
            name: s.name,
            options: s.options?.map((o: any) => ({
              name: o.name,
              extraPrice: o.extraPrice || 0,
            })),
          })) || [],
        });
      }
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
        await updateProduct(Number(id), payload);
      } else {
        await createProduct(payload);
      }
      message.success('保存成功');
      navigate('/product');
    } catch (e: any) {
      message.error(e.message || '保存失败');
    }
    setLoading(false);
  };

  return (
    <Card title={id ? '编辑商品' : '添加商品'}>
      <Form form={form} onFinish={onFinish} layout="vertical" style={{ maxWidth: 800 }}
        initialValues={{ status: true, sortOrder: 0, specs: [] }}>
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item name="name" label="商品名称" rules={[{ required: true, message: '请输入商品名称' }]}>
              <Input placeholder="如：拿铁咖啡" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="categoryId" label="所属分类" rules={[{ required: true, message: '请选择分类' }]}>
              <Select placeholder="选择分类">
                {categories.map((c: any) => <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>)}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={24}>
          <Col span={8}>
            <Form.Item name="basePrice" label="基础价格(元)" rules={[{ required: true, message: '请输入价格' }]}>
              <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="sortOrder" label="排序权重">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="status" label="上架状态" valuePropName="checked">
              <Switch checkedChildren="在售" unCheckedChildren="下架" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="imageUrl" label="商品图片URL">
          <Input placeholder="图片地址，如：https://example.com/coffee.jpg" />
        </Form.Item>

        <Form.Item name="description" label="商品描述">
          <Input.TextArea rows={2} placeholder="商品简介" />
        </Form.Item>

        <Divider orientation="left">规格设置</Divider>

        <Form.List name="specs">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name, ...restField }) => (
                <Card key={key} size="small" style={{ marginBottom: 12, background: '#fafafa' }}
                  extra={<Button type="text" danger icon={<MinusCircleOutlined />} onClick={() => remove(name)}>删除规格组</Button>}>
                  <Form.Item {...restField} name={[name, 'name']} label="规格名称" rules={[{ required: true }]}>
                    <Input placeholder="如：杯型、温度、甜度" style={{ width: 300 }} />
                  </Form.Item>
                  <Form.List name={[name, 'options']}>
                    {(optFields, { add: addOpt, remove: removeOpt }) => (
                      <>
                        {optFields.map(({ key: optKey, name: optName, ...optRest }) => (
                          <Row key={optKey} gutter={8} style={{ marginBottom: 8 }}>
                            <Col span={8}>
                              <Form.Item {...optRest} name={[optName, 'name']} rules={[{ required: true }]}>
                                <Input placeholder="选项名，如：大杯" />
                              </Form.Item>
                            </Col>
                            <Col span={6}>
                              <Form.Item {...optRest} name={[optName, 'extraPrice']}>
                                <InputNumber placeholder="加价" min={0} step={0.5} style={{ width: '100%' }} />
                              </Form.Item>
                            </Col>
                            <Col span={2}>
                              <Button type="text" danger icon={<MinusCircleOutlined />} onClick={() => removeOpt(optName)} />
                            </Col>
                          </Row>
                        ))}
                        <Button type="dashed" onClick={() => addOpt()} icon={<PlusOutlined />} size="small">添加选项</Button>
                      </>
                    )}
                  </Form.List>
                </Card>
              ))}
              <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />} style={{ width: '100%' }}>添加规格组</Button>
            </>
          )}
        </Form.List>

        <Divider />
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading} style={{ background: '#0D47A1' }}>保存商品</Button>
            <Button onClick={() => navigate('/product')}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}
