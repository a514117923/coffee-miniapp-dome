import { useEffect, useState } from 'react';
import { Table, Tag } from 'antd';
import { getOrders, updateOrderStatus } from '../../services/api';

const STATUS_MAP: Record<number, { label: string; color: string }> = {
  1: { label: '待支付', color: 'orange' },
  2: { label: '已支付', color: 'blue' },
  3: { label: '制作中', color: 'processing' },
  4: { label: '已完成', color: 'green' },
  5: { label: '已取消', color: 'default' },
};

export default function OrderList() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadOrders(); }, []);

  const loadOrders = async () => {
    setLoading(true);
    try { const data: any = await getOrders(); setOrders(data?.items || []); } catch (e) { console.error(e); }
    setLoading(false);
  };

  const columns = [
    { title: '订单号', dataIndex: 'orderNo', key: 'orderNo' },
    { title: '用户', render: (_: any, r: any) => r.user?.nickname || '-' },
    { title: '门店', render: (_: any, r: any) => r.store?.name || '-' },
    { title: '金额', dataIndex: 'payAmount', render: (v: number) => `¥${v}` },
    { title: '状态', dataIndex: 'status', render: (s: number) => <Tag color={STATUS_MAP[s]?.color}>{STATUS_MAP[s]?.label || s}</Tag> },
    { title: '时间', dataIndex: 'createdAt', render: (v: string) => new Date(v).toLocaleString('zh-CN') },
  ];

  return <div><h2 style={{ marginBottom: 16 }}>订单管理</h2><Table columns={columns} dataSource={orders} rowKey='id' loading={loading} /></div>;
}
