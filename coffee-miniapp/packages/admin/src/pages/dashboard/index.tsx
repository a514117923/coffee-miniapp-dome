import { useEffect, useState, useRef } from 'react';
import { Card, Col, Row, Statistic, Table, Tag, Spin } from 'antd';
import {
  ShoppingOutlined,
  UserOutlined,
  DollarOutlined,
  OrderedListOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';
import { getDashboardOverview, getProductRanking, getOrderTrend } from '../../services/api';

// Simple inline chart using SVG (no echarts dependency needed)
function MiniBarChart({ data, height = 200 }: { data: { label: string; value: number }[]; height?: number }) {
  if (!data || data.length === 0) return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>暂无数据</div>;

  const maxVal = Math.max(...data.map(d => d.value), 1);
  const barWidth = Math.min(40, (400 - 60) / data.length - 8);
  const chartWidth = 400;
  const chartHeight = height - 40;

  return (
    <svg width="100%" viewBox={`0 0 ${chartWidth} ${height}`} style={{ maxHeight: height }}>
      {data.map((d, i) => {
        const barH = (d.value / maxVal) * (chartHeight - 20);
        const x = 40 + i * ((chartWidth - 60) / data.length) + ((chartWidth - 60) / data.length - barWidth) / 2;
        const y = chartHeight - barH;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barWidth} height={barH} rx={3} fill="#0D47A1" opacity={0.8} />
            <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" fontSize={10} fill="#333">{d.value > 0 ? d.value : ''}</text>
            <text x={x + barWidth / 2} y={chartHeight + 15} textAnchor="middle" fontSize={10} fill="#666">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Dashboard() {
  const [overview, setOverview] = useState<any>({});
  const [ranking, setRanking] = useState<any[]>([]);
  const [orderTrend, setOrderTrend] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [overviewData, rankingData, trendData] = await Promise.all([
        getDashboardOverview().catch(() => ({})),
        getProductRanking(10).catch(() => []),
        getOrderTrend(7).catch(() => []),
      ]);
      setOverview(overviewData);
      setRanking(Array.isArray(rankingData) ? rankingData : []);
      setOrderTrend(Array.isArray(trendData) ? trendData : []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const trendChartData = orderTrend.map((d: any) => ({
    label: d.date ? new Date(d.date).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }) : '',
    value: Number(d.count) || 0,
  }));

  const columns = [
    { title: '排名', key: 'rank', width: 60, render: (_: any, __: any, i: number) => (
      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: '50%', background: i < 3 ? '#0D47A1' : '#f0f0f0', color: i < 3 ? '#fff' : '#333', fontSize: 12, fontWeight: 700 }}>{i + 1}</span>
    )},
    { title: '商品名称', dataIndex: 'productName', key: 'name' },
    { title: '销量', dataIndex: 'totalQuantity', key: 'qty', render: (v: number) => <Tag color="blue">{v}</Tag> },
    { title: '订单数', dataIndex: 'orderCount', key: 'orders' },
  ];

  const growthPositive = !overview.revenueGrowth?.startsWith('-');

  return (
    <Spin spinning={loading}>
      <div>
        <h2 style={{ marginBottom: 16 }}>数据看板</h2>

        {/* 核心指标 */}
        <Row gutter={[16, 16]}>
          <Col span={6}>
            <Card hoverable>
              <Statistic
                title="今日订单"
                value={overview.todayOrders || 0}
                prefix={<OrderedListOutlined />}
                valueStyle={{ color: '#0D47A1', fontSize: 28 }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card hoverable>
              <Statistic
                title="今日营收"
                value={overview.todayRevenue || 0}
                prefix={<DollarOutlined />}
                suffix="元"
                valueStyle={{ color: '#4CAF50', fontSize: 28 }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card hoverable>
              <Statistic
                title="在售商品"
                value={overview.totalProducts || 0}
                prefix={<ShoppingOutlined />}
                valueStyle={{ fontSize: 28 }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card hoverable>
              <Statistic
                title="用户总数"
                value={overview.totalUsers || 0}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#9C27B0', fontSize: 28 }}
              />
            </Card>
          </Col>
        </Row>

        {/* 营收 + 排行 */}
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={14}>
            <Card title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>营收概览</span>
                <Tag color={growthPositive ? 'green' : 'red'} icon={growthPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}>
                  同比 {overview.revenueGrowth || '0%'}
                </Tag>
              </div>
            }>
              <Row gutter={24} style={{ marginBottom: 16 }}>
                <Col span={8}>
                  <Statistic title="昨日营收" value={overview.yesterdayRevenue || 0} prefix="¥" valueStyle={{ fontSize: 20 }} />
                </Col>
                <Col span={8}>
                  <Statistic title="本月营收" value={overview.monthRevenue || 0} prefix="¥" valueStyle={{ fontSize: 20, color: '#0D47A1' }} />
                </Col>
                <Col span={8}>
                  <Statistic title="今日订单" value={overview.todayOrders || 0} suffix="单" valueStyle={{ fontSize: 20 }} />
                </Col>
              </Row>
              <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
                <div style={{ marginBottom: 8, fontWeight: 500, color: '#666' }}>近7天订单趋势</div>
                <MiniBarChart data={trendChartData} height={200} />
              </div>
            </Card>
          </Col>
          <Col span={10}>
            <Card title="商品销量排行">
              <Table columns={columns} dataSource={ranking} rowKey="productId" pagination={false} size="small" />
            </Card>
          </Col>
        </Row>
      </div>
    </Spin>
  );
}
