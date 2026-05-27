import { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, DatePicker, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { getCoupons, createCoupon, deleteCoupon } from '../../services/api';

export default function CouponManage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => { loadCoupons(); }, []);

  const loadCoupons = async () => {
    try { const data: any = await getCoupons(); setCoupons(data?.list || []); } catch (e) { console.error(e); }
  };

  const handleCreate = async (values: any) => {
    try {
      await createCoupon({ ...values, type: 'FIXED', startTime: values.timeRange[0].toISOString(), endTime: values.timeRange[1].toISOString() });
      message.success('创建成功');
      setModalOpen(false);
      loadCoupons();
    } catch (e: any) { message.error(e.message); }
  };

  const columns = [
    { title: '名称', dataIndex: 'name' },
    { title: '类型', dataIndex: 'type', render: (t: number) => ['满减', '折扣', '免配送'][t - 1] || t },
    { title: '面值/折扣', dataIndex: 'discountValue' },
    { title: '门槛', dataIndex: 'threshold', render: (v: number) => v > 0 ? `满${v}元` : '无门槛' },
    { title: '已领/总量', render: (_: any, r: any) => `${r.usedCount}/${r.totalCount}` },
    { title: '状态', dataIndex: 'status', render: (s: number) => s === 1 ? '启用' : '禁用' },
    {
      title: '操作', render: (_: any, r: any) => (
        <Button type='link' danger size='small' onClick={async () => { await deleteCoupon(r.id); loadCoupons(); }}>删除</Button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>优惠券管理</h2>
        <Button type='primary' icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>创建优惠券</Button>
      </div>
      <Table columns={columns} dataSource={coupons} rowKey='id' />
      <Modal title='创建优惠券' open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()}>
        <Form form={form} onFinish={handleCreate} layout='vertical'>
          <Form.Item name='name' label='名称' rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name='value' label='优惠金额(元)' rules={[{ required: true }]}><InputNumber min={0.01} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name='minOrderAmount' label='最低消费(元)'><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name='totalQuantity' label='发放总量' rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name='timeRange' label='有效期' rules={[{ required: true }]}><DatePicker.RangePicker showTime style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
