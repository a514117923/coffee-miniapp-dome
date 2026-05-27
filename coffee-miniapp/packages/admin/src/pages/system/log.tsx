import { useEffect, useState } from 'react';
import { Table, Tag, Input, Space, Button } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { getLogs } from '../../services/api';

const ACTION_MAP: Record<string, { label: string; color: string }> = {
  CREATE: { label: '新增', color: 'green' },
  UPDATE: { label: '修改', color: 'blue' },
  DELETE: { label: '删除', color: 'red' },
  LOGIN: { label: '登录', color: 'purple' },
};

export default function LogList() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');

  useEffect(() => { loadLogs(); }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data: any = await getLogs(keyword ? { keyword } : {});
      setLogs(data?.list || data?.items || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '操作人', key: 'operator', render: (_: any, r: any) => r.adminUser?.realName || r.adminUser?.username || '-' },
    { title: '操作类型', dataIndex: 'action', key: 'action', render: (a: string) => <Tag color={ACTION_MAP[a]?.color || 'default'}>{ACTION_MAP[a]?.label || a}</Tag> },
    { title: '操作模块', dataIndex: 'module', key: 'module' },
    { title: '操作描述', dataIndex: 'description', key: 'desc', ellipsis: true },
    { title: 'IP地址', dataIndex: 'ip', key: 'ip', width: 140 },
    { title: '操作时间', dataIndex: 'createdAt', key: 'createdAt', render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-' },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>操作日志</h2>
        <Space>
          <Input placeholder="搜索操作人/模块" prefix={<SearchOutlined />} value={keyword} onChange={e => setKeyword(e.target.value)} onPressEnter={loadLogs} style={{ width: 240 }} />
          <Button icon={<ReloadOutlined />} onClick={loadLogs}>刷新</Button>
        </Space>
      </div>
      <Table columns={columns} dataSource={logs} rowKey="id" loading={loading} />
    </div>
  );
}
