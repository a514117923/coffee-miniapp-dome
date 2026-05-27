import { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, Tag, Image } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getProducts, deleteProduct } from '../../services/api';

export default function ProductList() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { loadProducts(); }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data: any = await getProducts();
      setProducts(Array.isArray(data?.list) ? data.list : Array.isArray(data) ? data : []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '删除后不可恢复，确认删除该商品？',
      onOk: async () => {
        await deleteProduct(id);
        loadProducts();
      },
    });
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '商品图片', dataIndex: 'imageUrl', key: 'image', width: 100, render: (url: string) => <Image src={url} width={60} height={60} style={{ borderRadius: 8, objectFit: 'cover' }} /> },
    { title: '商品名称', dataIndex: 'name', key: 'name' },
    { title: '基础价格', dataIndex: 'basePrice', key: 'price', render: (v: number) => `¥${v}` },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s: number) => <Tag color={s === 1 ? 'green' : 'red'}>{s === 1 ? '在售' : '下架'}</Tag> },
    { title: '排序', dataIndex: 'sortOrder', key: 'sort', width: 80 },
    {
      title: '操作', key: 'action', width: 180,
      render: (_: any, record: any) => (
        <Space>
          <Button type='link' size='small' onClick={() => navigate(`/product/edit/${record.id}`)}>编辑</Button>
          <Button type='link' danger size='small' onClick={() => handleDelete(record.id)}>删除</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>商品管理</h2>
        <Button type='primary' icon={<PlusOutlined />} onClick={() => navigate('/product/create')}>添加商品</Button>
      </div>
      <Table columns={columns} dataSource={products} rowKey='id' loading={loading} />
    </div>
  );
}
