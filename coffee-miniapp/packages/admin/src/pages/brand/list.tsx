import { useEffect, useState } from 'react';
import { Table, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { getBrands } from '../../services/api';

export default function BrandList() {
  const [brands, setBrands] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => { loadBrands(); }, []);

  const loadBrands = async () => {
    try { const data: any = await getBrands(); setBrands(data?.list || []); } catch (e) { console.error(e); }
  };

  const columns = [
    { title: '品牌名称', dataIndex: 'name' },
    { title: '门店数', key: 'stores', render: (_: any, r: any) => r._count?.stores || 0 },
    { title: '商品数', key: 'products', render: (_: any, r: any) => r._count?.products || 0 },
    { title: '状态', dataIndex: 'status', render: (s: number) => s === 1 ? '启用' : '禁用' },
    { title: '操作', render: (_: any, r: any) => <Button type='link' onClick={() => navigate(`/brand/edit/${r.id}`)}>编辑</Button> },
  ];

  return <div><h2 style={{ marginBottom: 16 }}>品牌管理</h2><Table columns={columns} dataSource={brands} rowKey='id' /></div>;
}
