import { useEffect, useState } from 'react';
import { Card, Table, Tag, Tabs, Descriptions, Statistic, Row, Col, Progress } from 'antd';
import { getRechargeStats } from '../../services/api';

const LEVEL_MAP: Record<number, { label: string; color: string }> = {
  1: { label: '普通会员', color: 'default' },
  2: { label: '银卡会员', color: 'blue' },
  3: { label: '金卡会员', color: 'gold' },
  4: { label: '钻石会员', color: 'purple' },
};

export default function MemberManage() {
  const [stats, setStats] = useState<any>({});
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => { loadStats(); }, []);

  const loadStats = async () => {
    try {
      const data: any = await getRechargeStats().catch(() => ({}));
      setStats(data);
    } catch (e) { console.error(e); }
  };

  const memberColumns = [
    { title: '等级', dataIndex: 'level', key: 'level', render: (l: number) => <Tag color={LEVEL_MAP[l]?.color}>{LEVEL_MAP[l]?.label || `Lv.${l}`}</Tag> },
    { title: '等级名称', dataIndex: 'name', key: 'name' },
    { title: '充值门槛', dataIndex: 'threshold', key: 'threshold', render: (v: number) => `¥${v}` },
    { title: '折扣率', dataIndex: 'discount', key: 'discount', render: (v: number) => v ? `${(v * 100).toFixed(0)}%` : '无折扣' },
    { title: '积分倍率', dataIndex: 'pointsRate', key: 'pointsRate', render: (v: number) => `${v || 1}x` },
  ];

  const mockLevels = [
    { level: 1, name: '普通会员', threshold: 0, discount: 1.0, pointsRate: 1 },
    { level: 2, name: '银卡会员', threshold: 200, discount: 0.95, pointsRate: 1.2 },
    { level: 3, name: '金卡会员', threshold: 500, discount: 0.9, pointsRate: 1.5 },
    { level: 4, name: '钻石会员', threshold: 1000, discount: 0.85, pointsRate: 2 },
  ];

  const rechargeColumns = [
    { title: '充值金额', dataIndex: 'amount', key: 'amount', render: (v: number) => `¥${v}` },
    { title: '赠送金额', dataIndex: 'bonus', key: 'bonus', render: (v: number) => v > 0 ? `¥${v}` : '-' },
    { title: '赠送积分', dataIndex: 'points', key: 'points' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s: number) => <Tag color={s === 1 ? 'green' : 'default'}>{s === 1 ? '启用' : '禁用'}</Tag> },
  ];

  const mockRechargePlans = [
    { amount: 50, bonus: 0, points: 50, status: 1 },
    { amount: 100, bonus: 5, points: 120, status: 1 },
    { amount: 200, bonus: 15, points: 250, status: 1 },
    { amount: 500, bonus: 50, points: 600, status: 1 },
    { amount: 1000, bonus: 120, points: 1300, status: 1 },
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
          key: 'levels',
          label: '会员等级',
          children: (
            <Card>
              <Table columns={memberColumns} dataSource={mockLevels} rowKey="level" pagination={false} />
            </Card>
          ),
        },
        {
          key: 'recharge',
          label: '充值方案',
          children: (
            <Card>
              <Table columns={rechargeColumns} dataSource={mockRechargePlans} rowKey="amount" pagination={false} />
            </Card>
          ),
        },
      ]} />
    </div>
  );
}
