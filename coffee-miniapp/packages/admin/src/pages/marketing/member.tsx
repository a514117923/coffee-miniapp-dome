import { useEffect, useState } from 'react';
import { Card, Table, Tag, Tabs, Statistic, Row, Col, Avatar, Space, Input, Select, Button, Switch, Modal, message } from 'antd';
import { UserOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getRechargeStats, getMembers, updateMemberStatus } from '../../services/api';

const { Search } = Input;

const LEVEL_MAP: Record<number, { label: string; color: string }> = {
  1: { label: '普通会员', color: 'default' },
  2: { label: '银卡会员', color: 'blue' },
  3: { label: '金卡会员', color: 'gold' },
  4: { label: '钻石会员', color: 'purple' },
};

export default function MemberManage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>({});
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [keyword, setKeyword] = useState('');
  const [levelFilter, setLevelFilter] = useState<number | undefined>(undefined);

  useEffect(() => { loadStats(); }, []);
  useEffect(() => { if (activeTab === 'list') loadMembers(page); }, [activeTab, page]);

  const loadStats = async () => {
    try {
      const data: any = await getRechargeStats().catch(() => ({}));
      setStats(data);
    } catch (e) { console.error(e); }
  };

  const loadMembers = async (p: number) => {
    setLoading(true);
    try {
      const params: any = { page: p, pageSize: 20 };
      if (keyword) params.keyword = keyword;
      if (levelFilter) params.level = levelFilter;
      const data: any = await getMembers(params).catch(() => ({ list: [], total: 0 }));
      setMembers(Array.isArray(data) ? data : (data?.list || []));
      setTotal(data?.total || 0);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleSearch = (value: string) => {
    setKeyword(value);
    setPage(1);
    loadMembers(1);
  };

  const handleLevelChange = (value: number | undefined) => {
    setLevelFilter(value);
    setPage(1);
    loadMembers(1);
  };

  const handleReset = () => {
    setKeyword('');
    setLevelFilter(undefined);
    setPage(1);
    setTimeout(() => loadMembers(1), 0);
  };

  const handleStatusChange = (record: any, checked: boolean) => {
    Modal.confirm({
      title: checked ? '确认启用该用户？' : '确认禁用该用户？',
      content: `用户：${record.nickname || record.phone || record.id}`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          await updateMemberStatus(record.id, checked ? 1 : 0);
          message.success(checked ? '已启用' : '已禁用');
          loadMembers(page);
        } catch (e: any) {
          message.error(e.message || '操作失败');
        }
      },
    });
  };

  const memberListColumns = [
    {
      title: '用户',
      key: 'user',
      render: (_: any, record: any) => (
        <Space>
          <Avatar src={record.avatarUrl} icon={<UserOutlined />} size="small" />
          <span>{record.nickname || '未设置昵称'}</span>
        </Space>
      ),
    },
    { title: '手机号', dataIndex: 'phone', key: 'phone', render: (v: string) => v || '-' },
    {
      title: '会员等级',
      key: 'level',
      render: (_: any, record: any) => {
        const levelName = record.member?.levelName || LEVEL_MAP[record.memberLevel]?.label;
        const color = LEVEL_MAP[record.memberLevel]?.color || 'default';
        return <Tag color={color}>{levelName || `Lv.${record.memberLevel}`}</Tag>;
      },
    },
    { title: '积分', dataIndex: 'points', key: 'points' },
    {
      title: '余额',
      dataIndex: 'balance',
      key: 'balance',
      render: (v: number) => `¥${Number(v || 0).toFixed(2)}`,
    },
    {
      title: '累计消费',
      key: 'totalSpent',
      render: (_: any, record: any) => record.member?.totalSpent ? `¥${Number(record.member.totalSpent).toFixed(2)}` : '-',
    },
    {
      title: '订单数',
      key: 'totalOrders',
      render: (_: any, record: any) => record.member?.totalOrders || 0,
    },
    {
      title: '状态',
      key: 'status',
      render: (_: any, record: any) => (
        <Switch
          checked={record.status !== 0}
          checkedChildren="正常"
          unCheckedChildren="禁用"
          onChange={(checked) => handleStatusChange(record, checked)}
        />
      ),
    },
    {
      title: '注册时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v: string) => v ? new Date(v).toLocaleDateString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => navigate(`/marketing/member/${record.id}`)}>
            详情
          </Button>
        </Space>
      ),
    },
  ];

  const mockLevels = [
    { level: 1, name: '普通会员', threshold: 0, discount: 1.0, pointsRate: 1 },
    { level: 2, name: '银卡会员', threshold: 200, discount: 0.95, pointsRate: 1.2 },
    { level: 3, name: '金卡会员', threshold: 500, discount: 0.9, pointsRate: 1.5 },
    { level: 4, name: '钻石会员', threshold: 1000, discount: 0.85, pointsRate: 2 },
  ];

  const levelColumns = [
    { title: '等级', dataIndex: 'level', key: 'level', render: (l: number) => <Tag color={LEVEL_MAP[l]?.color}>{LEVEL_MAP[l]?.label || `Lv.${l}`}</Tag> },
    { title: '等级名称', dataIndex: 'name', key: 'name' },
    { title: '充值门槛', dataIndex: 'threshold', key: 'threshold', render: (v: number) => `¥${v}` },
    { title: '折扣率', dataIndex: 'discount', key: 'discount', render: (v: number) => v ? `${(v * 100).toFixed(0)}%` : '无折扣' },
    { title: '积分倍率', dataIndex: 'pointsRate', key: 'pointsRate', render: (v: number) => `${v || 1}x` },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>会员管理</h2>

      <Tabs activeKey={activeTab} onChange={setActiveTab} items={[
        {
          key: 'overview',
          label: '会员概览',
          children: (
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <Card><Statistic title="总会员数" value={stats.totalMembers || 0} valueStyle={{ color: '#0D47A1' }} /></Card>
              </Col>
              <Col span={6}>
                <Card><Statistic title="本月新增" value={stats.monthNewMembers || 0} valueStyle={{ color: '#4CAF50' }} /></Card>
              </Col>
              <Col span={6}>
                <Card><Statistic title="充值总额" value={stats.totalRecharge || 0} prefix="¥" valueStyle={{ color: '#FF9800' }} /></Card>
              </Col>
              <Col span={6}>
                <Card><Statistic title="活跃率" value={stats.activeRate || 0} suffix="%" valueStyle={{ color: '#9C27B0' }} /></Card>
              </Col>
            </Row>
          ),
        },
        {
          key: 'list',
          label: '会员列表',
          children: (
            <Card>
              <div style={{ marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
                <Search
                  placeholder="搜索手机号或昵称"
                  allowClear
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onSearch={handleSearch}
                  style={{ width: 260 }}
                />
                <Select
                  placeholder="筛选等级"
                  allowClear
                  value={levelFilter}
                  onChange={handleLevelChange}
                  style={{ width: 160 }}
                  options={[
                    { label: '全部等级', value: undefined },
                    { label: '普通会员', value: 1 },
                    { label: '银卡会员', value: 2 },
                    { label: '金卡会员', value: 3 },
                    { label: '钻石会员', value: 4 },
                  ]}
                />
                <Button onClick={handleReset}>重置</Button>
              </div>
              <Table
                columns={memberListColumns}
                dataSource={members}
                rowKey="id"
                loading={loading}
                pagination={{
                  current: page,
                  pageSize: 20,
                  total,
                  onChange: (p) => setPage(p),
                }}
              />
            </Card>
          ),
        },
        {
          key: 'levels',
          label: '会员等级',
          children: (
            <Card>
              <Table columns={levelColumns} dataSource={mockLevels} rowKey="level" pagination={false} />
            </Card>
          ),
        },
      ]} />
    </div>
  );
}
