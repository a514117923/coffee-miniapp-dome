import { useEffect, useState } from 'react';
import { Table, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getStores } from '../../services/api';

export default function StoreList() {
  const [stores, setStores] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => { loadStores(); }, []);

  const loadStores = async () => {
    try { const data: any = await getStores(); setStores(Array.isArray(data) ? data : (data?.list || [])); } catch (e) { console.error(e); }
  };

  const columns = [
    { title: '门店名称', dataIndex: 'name' },
    { title: '地址', dataIndex: 'address' },
    { title: '电话', dataIndex: 'phone' },
    { title: '营业时间', dataIndex: 'businessHours' },
    { title: '状态', dataIndex: 'status', render: (s: number) => s === 1 ? '营业中' : '休息中' },
  ];

  return <div><div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}><h2>门店管理</h2><Button type='primary' icon={<PlusOutlined />} onClick={() => navigate('/store/create')}>添加门店</Button></div><Table columns={columns} dataSource={stores} rowKey='id' /></div>;
}
