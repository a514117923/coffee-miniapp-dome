import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Table, Tag, Button, Space, Avatar, message, Modal, Form, Input, InputNumber } from 'antd';
import { UserOutlined, ArrowLeftOutlined, EditOutlined, StopOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { getMemberDetail, getMemberOrders, updateMember, updateMemberStatus } from '../../services/api';

const LEVEL_MAP: Record<number, { label: string; color: string }> = {
  1: { label: '普通会员', color: 'default' },
  2: { label: '银卡会员', color: 'blue' },
  3: { label: '金卡会员', color: 'gold' },
  4: { label: '钻石会员', color: 'purple' },
};

const ORDER_STATUS_MAP: Record<number, { label: string; color: string }> = {
  1: { label: '待支付', color: 'orange' },
  2: { label: '已支付', color: 'blue' },
  3: { label: '制作中', color: 'cyan' },
  4: { label: '待取餐', color: 'purple' },
  5: { label: '已完成', color: 'green' },
  6: { label: '已取消', color: 'default' },
};

export default function MemberDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [member, setMember] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (id) {
      loadMember();
      loadOrders();
    }
  }, [id]);

  const loadMember = async () => {
    setLoading(true);
    try {
      const data: any = await getMemberDetail(id!);
      setMember(data);
    } catch (e: any) {
      message.error(e.message || '加载失败');
    }
    setLoading(false);
  };

  const loadOrders = async () => {
    try {
      const data: any = await getMemberOrders(id!);
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) { console.error(e); }
  };

  const handleEdit = () => {
    form.setFieldsValue({
      nickname: member?.nickname,
      phone: member?.phone,
      memberLevel: member?.memberLevel,
    });
    setEditVisible(true);
  };

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields();
      setEditLoading(true);
      await updateMember(id!, values);
      message.success('更新成功');
      setEditVisible(false);
      loadMember();
    } catch (e: any) {
      if (e.message) message.error(e.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleStatusToggle = () => {
    const isEnabled = member?.status !== 0;
    Modal.confirm({
      title: isEnabled ? '确认禁用该用户？' : '确认启用该用户？',
      content: `用户：${member?.nickname || member?.phone || member?.id}`,
      okText: '确认',
      cancelText: '取消',
      okType: isEnabled ? 'primary' : 'default',
      onOk: async () => {
        try {
          await updateMemberStatus(id!, isEnabled ? 0 : 1);
          message.success(isEnabled ? '已禁用' : '已启用');
          loadMember();
        } catch (e: any) {
          message.error(e.message || '操作失败');
        }
      },
    });
  };

  const orderColumns = [
    { title: '订单号', dataIndex: 'orderNo', key: 'orderNo' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (v: number) => <Tag color={ORDER_STATUS_MAP[v]?.color}>{ORDER_STATUS_MAP[v]?.label || '未知'}</Tag>,
    },
    {
      title: '金额',
      dataIndex: 'payAmount',
      key: 'payAmount',
      render: (v: any) => `¥${Number(v || 0).toFixed(2)}`,
    },
    {
      title: '下单时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
  ];

  if (!member && loading) {
    return <div style={{ textAlign: 'center', padding: 100 }}>加载中...</div>;
  }

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/marketing/member')}>返回</Button>
        <h2 style={{ margin: 0 }}>用户详情</h2>
        <div style={{ flex: 1 }} />
        {member && (
          <Button
            danger={member.status !== 0}
            type={member.status === 0 ? 'primary' : 'default'}
            icon={member.status !== 0 ? <StopOutlined /> : <CheckCircleOutlined />}
            onClick={handleStatusToggle}
          >
            {member.status !== 0 ? '禁用用户' : '启用用户'}
          </Button>
        )}
      </div>

      {/* 基本信息 */}
      <Card title="基本信息" style={{ marginBottom: 16 }} extra={<Button icon={<EditOutlined />} onClick={handleEdit}>编辑</Button>}>
        <Descriptions column={2}>
          <Descriptions.Item label="头像">
            <Avatar src={member?.avatarUrl} icon={<UserOutlined />} size={64} />
          </Descriptions.Item>
          <Descriptions.Item label="昵称">{member?.nickname || '未设置'}</Descriptions.Item>
          <Descriptions.Item label="手机号">{member?.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label="注册时间">{member?.createdAt ? new Date(member.createdAt).toLocaleString('zh-CN') : '-'}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={member?.status === 0 ? 'red' : 'green'}>{member?.status === 0 ? '已禁用' : '正常'}</Tag>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 会员信息 */}
      <Card title="会员信息" style={{ marginBottom: 16 }}>
        <Descriptions column={2}>
          <Descriptions.Item label="会员等级">
            <Tag color={LEVEL_MAP[member?.memberLevel]?.color}>{LEVEL_MAP[member?.memberLevel]?.label || `Lv.${member?.memberLevel}`}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="积分">{member?.points || 0}</Descriptions.Item>
          <Descriptions.Item label="余额">¥{Number(member?.balance || 0).toFixed(2)}</Descriptions.Item>
          <Descriptions.Item label="累计消费">¥{Number(member?.member?.totalSpent || 0).toFixed(2)}</Descriptions.Item>
          <Descriptions.Item label="订单数">{member?.member?.totalOrders || member?.orderCount || 0}</Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 收货地址 */}
      <Card title="收货地址" style={{ marginBottom: 16 }}>
        {member?.addresses?.length > 0 ? (
          <Table
            dataSource={member.addresses}
            rowKey="id"
            pagination={false}
            size="small"
            columns={[
              { title: '姓名', dataIndex: 'name', key: 'name' },
              { title: '电话', dataIndex: 'phone', key: 'phone' },
              { title: '地址', dataIndex: 'detail', key: 'detail' },
              {
                title: '默认',
                dataIndex: 'isDefault',
                key: 'isDefault',
                render: (v: boolean) => v ? <Tag color="green">默认</Tag> : '-',
              },
            ]}
          />
        ) : (
          <div style={{ color: '#999', textAlign: 'center', padding: 24 }}>暂无收货地址</div>
        )}
      </Card>

      {/* 订单历史 */}
      <Card title="最近订单（最近10笔）">
        <Table
          columns={orderColumns}
          dataSource={orders}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      {/* 编辑弹窗 */}
      <Modal
        title="编辑用户信息"
        open={editVisible}
        onOk={handleEditSubmit}
        onCancel={() => setEditVisible(false)}
        confirmLoading={editLoading}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="昵称" name="nickname">
            <Input placeholder="请输入昵称" />
          </Form.Item>
          <Form.Item label="手机号" name="phone">
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item label="会员等级" name="memberLevel">
            <InputNumber min={1} max={4} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
