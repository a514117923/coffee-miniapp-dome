import { useEffect, useState } from 'react';
import { Card, Descriptions, Table, Tag, Button, Steps, Modal, Space } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrders, updateOrderStatus } from '../../services/api';

const STATUS_MAP: Record<number, { label: string; color: string }> = {
  1: { label: '待支付', color: 'orange' },
  2: { label: '已支付', color: 'blue' },
  3: { label: '制作中', color: 'processing' },
  4: { label: '已完成', color: 'green' },
  5: { label: '已取消', color: 'default' },
  6: { label: '已退款', color: 'red' },
};

const PAYMENT_MAP: Record<string, string> = {
  WECHAT: '微信支付',
  ALIPAY: '支付宝',
  BALANCE: '余额支付',
};

const DELIVERY_MAP: Record<string, string> = {
  PICKUP: '门店自提',
  DELIVERY: '外卖配送',
};

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadOrder(); }, [id]);

  const loadOrder = async () => {
    setLoading(true);
    try {
      const data: any = await getOrders({ id });
      const list = data?.items || data?.list || [];
      const found = list.find((o: any) => String(o.id) === String(id));
      if (found) setOrder(found);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleStatusChange = (status: number) => {
    Modal.confirm({
      title: '确认操作',
      content: `确认将订单状态改为「${STATUS_MAP[status]?.label}」？`,
      onOk: async () => {
        await updateOrderStatus(Number(id), status);
        loadOrder();
      },
    });
  };

  if (!order) {
    return <Card loading={loading}><p>订单加载中...</p></Card>;
  }

  const itemColumns = [
    { title: '商品', dataIndex: 'productName', key: 'name' },
    { title: '规格', key: 'specs', render: (_: any, r: any) => r.specs ? JSON.stringify(r.specs) : '-' },
    { title: '数量', dataIndex: 'quantity', key: 'qty' },
    { title: '小计', dataIndex: 'subtotal', key: 'subtotal', render: (v: number) => `¥${v}` },
  ];

  const currentStep = order.status >= 4 ? 3 : order.status - 1;

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>订单详情</h2>
        <Button onClick={() => navigate('/order')}>返回列表</Button>
      </div>

      {/* 订单进度 */}
      <Card style={{ marginBottom: 16 }}>
        <Steps current={currentStep} items={[
          { title: '待支付' },
          { title: '已支付' },
          { title: '制作中' },
          { title: '已完成' },
        ]} />
      </Card>

      {/* 基本信息 */}
      <Card title="订单信息" style={{ marginBottom: 16 }}>
        <Descriptions column={2}>
          <Descriptions.Item label="订单号">{order.orderNo}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={STATUS_MAP[order.status]?.color}>{STATUS_MAP[order.status]?.label || order.status}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="支付方式">{PAYMENT_MAP[order.paymentType] || order.paymentType}</Descriptions.Item>
          <Descriptions.Item label="配送方式">{DELIVERY_MAP[order.deliveryType] || order.deliveryType}</Descriptions.Item>
          <Descriptions.Item label="门店">{order.store?.name || '-'}</Descriptions.Item>
          <Descriptions.Item label="用户">{order.user?.nickname || '-'}</Descriptions.Item>
          <Descriptions.Item label="下单时间">{order.createdAt ? new Date(order.createdAt).toLocaleString('zh-CN') : '-'}</Descriptions.Item>
          <Descriptions.Item label="支付时间">{order.paidAt ? new Date(order.paidAt).toLocaleString('zh-CN') : '-'}</Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 商品列表 */}
      <Card title="商品明细" style={{ marginBottom: 16 }}>
        <Table columns={itemColumns} dataSource={order.items || []} rowKey="id" pagination={false} size="small" />
        <div style={{ textAlign: 'right', marginTop: 16 }}>
          <Space direction="vertical" align="end">
            <span>商品总额：¥{order.totalAmount || 0}</span>
            <span>优惠金额：-¥{order.discountAmount || 0}</span>
            <span style={{ fontSize: 18, fontWeight: 700, color: '#0D47A1' }}>实付金额：¥{order.payAmount || 0}</span>
          </Space>
        </div>
      </Card>

      {/* 操作按钮 */}
      <Card title="订单操作">
        <Space>
          {order.status === 1 && (
            <Button type="primary" onClick={() => handleStatusChange(2)}>确认支付</Button>
          )}
          {order.status === 2 && (
            <Button type="primary" onClick={() => handleStatusChange(3)}>开始制作</Button>
          )}
          {order.status === 3 && (
            <Button type="primary" onClick={() => handleStatusChange(4)}>完成制作</Button>
          )}
          {[1, 2].includes(order.status) && (
            <Button danger onClick={() => handleStatusChange(5)}>取消订单</Button>
          )}
        </Space>
      </Card>
    </div>
  );
}
