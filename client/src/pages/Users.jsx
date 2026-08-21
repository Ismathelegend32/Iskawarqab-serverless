import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Tag,
  Avatar,
  Button,
  Input,
  Tabs,
  Popconfirm,
  message,
  Tooltip,
  Badge,
  Modal,
  Form,
  Select,
} from 'antd';
import {
  UserOutlined,
  SearchOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  UndoOutlined,
  CrownOutlined,
  UserAddOutlined,
  MailOutlined,
  CloseCircleOutlined,
  SafetyCertificateOutlined,
  RestOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { userService } from '../services/api';

const Users = ({ activeUser, onSelectActiveUser }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'pending' | 'deleted'
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);

  const [createForm] = Form.useForm();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Fetch all users
      const data = await userService.getAll('all');
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      message.error('Cillad ayaa ka dhacday soo qaadashada users-ka');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on tab & search text
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name || '').toLowerCase().includes(searchText.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchText.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTab === 'pending') {
      return !u.isDeleted && !u.isApproved;
    }
    if (activeTab === 'deleted') {
      return Boolean(u.isDeleted);
    }
    // 'active' tab
    return !u.isDeleted && u.isApproved;
  });

  const countPending = users.filter((u) => !u.isDeleted && !u.isApproved).length;
  const countDeleted = users.filter((u) => Boolean(u.isDeleted)).length;
  const countActive = users.filter((u) => !u.isDeleted && u.isApproved).length;

  // Actions
  const handleApprove = async (id) => {
    try {
      await userService.approve(id);
      message.success('User-ka waa la approved gareeyay! Wuu soo geli karaa hada.');
      fetchUsers();
    } catch (err) {
      message.error('Cillad ayaa ka dhacday approval-ka');
    }
  };

  const handleSoftDelete = async (id) => {
    try {
      await userService.softDelete(id);
      message.warning('User-ka waxaa loo diray Recycle Bin (Soft Deleted).');
      fetchUsers();
    } catch (err) {
      message.error('Cillad ayaa ka dhacday tirtiridda user-ka');
    }
  };

  const handleRestore = async (id) => {
    try {
      await userService.restore(id);
      message.success('User-ka waa la soo celiyay (Restored) si guul leh!');
      fetchUsers();
    } catch (err) {
      message.error('Cillad ayaa ka dhacday restore-ka');
    }
  };

  const handlePermanentDelete = async (id) => {
    try {
      await userService.permanentDelete(id);
      message.error('User-ka si buuxda ayaa looga tirtiray database-ka!');
      fetchUsers();
    } catch (err) {
      message.error('Cillad ayaa ka dhacday permanent delete-ka');
    }
  };

  const handleToggleRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await userService.update(user._id, { role: newRole });
      message.info(`Role-ka user-ka waxaa loo badalay ${newRole.toUpperCase()}`);
      fetchUsers();
    } catch (err) {
      message.error('Cillad ayaa ka dhacday badalaadda role-ka');
    }
  };

  const handleCreateUserSubmit = async (values) => {
    setCreateLoading(true);
    try {
      await userService.create({
        ...values,
        isApproved: true, // Admin created users are auto-approved
      });
      message.success('User cusub ayaa la abuuray oo la approved gareeyay!');
      setCreateModalOpen(false);
      createForm.resetFields();
      fetchUsers();
    } catch (err) {
      message.error(err.response?.data?.error || 'Cillad ayaa ka dhacday abuuridda user-ka');
    } finally {
      setCreateLoading(false);
    }
  };

  const columns = [
    {
      title: 'User Profile',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar
            size={40}
            src={record.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
            icon={<UserOutlined />}
            style={{ border: '1px solid #4ade80', flexShrink: 0 }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: 700, color: '#dde5da', fontSize: 14 }}>
              {record.name}{' '}
              {record._id === activeUser?._id && (
                <Tag color="success" style={{ marginLeft: 4, fontSize: 10 }}>You</Tag>
              )}
            </span>
            <span style={{ fontSize: 12, color: '#bccabb' }}>{record.email}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role, record) => (
        <Tooltip title="Gudbi si aad role-ka u badasho">
          <Tag
            color={role === 'admin' ? 'gold' : 'blue'}
            onClick={() => handleToggleRole(record)}
            style={{ cursor: 'pointer', borderRadius: 8, padding: '2px 10px', fontWeight: 700 }}
          >
            {role === 'admin' ? '👑 SUPER ADMIN' : '👤 USER'}
          </Tag>
        </Tooltip>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => {
        if (record.isDeleted) {
          return <Tag color="error" icon={<RestOutlined />}>Recycle Bin</Tag>;
        }
        if (!record.isApproved) {
          return <Tag color="warning" icon={<ExclamationCircleOutlined />}>Pending Approval</Tag>;
        }
        return <Tag color="success" icon={<CheckCircleOutlined />}>Approved & Active</Tag>;
      },
    },
    {
      title: 'Registered Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => (date ? new Date(date).toLocaleDateString() : 'N/A'),
    },
    {
      title: 'Super Admin Actions',
      key: 'actions',
      render: (_, record) => {
        const isSelf = record._id === activeUser?._id;

        if (record.isDeleted) {
          return (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button
                type="primary"
                size="small"
                icon={<UndoOutlined />}
                onClick={() => handleRestore(record._id)}
                style={{ backgroundColor: '#4ade80', color: '#06110c', fontWeight: 700, borderRadius: 8 }}
              >
                Restore
              </Button>

              <Popconfirm
                title="Ma sigee tahay inaa si buuxda u tirtirto user-kan?"
                description="Tallaabadan dib looma soo celin karo!"
                onConfirm={() => handlePermanentDelete(record._id)}
                okText="Haa, Tirtir"
                cancelText="Maya"
              >
                <Button danger size="small" icon={<DeleteOutlined />} style={{ borderRadius: 8 }}>
                  Purge Permanent
                </Button>
              </Popconfirm>
            </div>
          );
        }

        if (!record.isApproved) {
          return (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                onClick={() => handleApprove(record._id)}
                style={{ backgroundColor: '#4ade80', color: '#06110c', fontWeight: 700, borderRadius: 8 }}
              >
                Approve User
              </Button>

              <Popconfirm
                title="Ma dhab ayaa in loo diado user-kan?"
                onConfirm={() => handleSoftDelete(record._id)}
                okText="Haa, Diad"
                cancelText="Maya"
              >
                <Button danger size="small" icon={<CloseCircleOutlined />} style={{ borderRadius: 8 }}>
                  Reject / Recycle
                </Button>
              </Popconfirm>
            </div>
          );
        }

        // Active user actions
        return (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!isSelf && (
              <Popconfirm
                title="User-kan ma u dirtaa Recycle Bin?"
                description="User-ku ma soo geli karo inta uu Recycle Bin ku jiro, laakiin dib ayaa loo restore gareeyn karaa."
                onConfirm={() => handleSoftDelete(record._id)}
                okText="Haa, Dir Bin"
                cancelText="Kansal"
              >
                <Button danger size="small" icon={<RestOutlined />} style={{ borderRadius: 8 }}>
                  Recycle Bin
                </Button>
              </Popconfirm>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header section with responsive flex container */}
      <div className="responsive-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CrownOutlined style={{ color: '#4ade80', fontSize: 24 }} />
            <h1 className="responsive-header-title" style={{ fontSize: 26, fontWeight: 800, color: '#dde5da', margin: 0 }}>
              Super Admin User Control Panel
            </h1>
          </div>
          <p style={{ color: '#bccabb', fontSize: 14, marginTop: 4 }}>
            Kala maamul approval-ka users-ka, role-yada, iyo Recycle Bin (Soft Delete & Restore).
          </p>
        </div>

        <Button
          type="primary"
          size="large"
          icon={<UserAddOutlined />}
          onClick={() => setCreateModalOpen(true)}
          style={{
            borderRadius: 12,
            backgroundColor: '#4ade80',
            color: '#06110c',
            fontWeight: 800,
          }}
        >
          + Add New User
        </Button>
      </div>

      {/* Tabs & Search controls */}
      <Card className="glass-panel" style={{ borderRadius: 20, padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: 'active',
                label: (
                  <span style={{ fontWeight: 700 }}>
                    👥 Active Users <Badge count={countActive} overflowCount={99} style={{ backgroundColor: '#4ade80', color: '#06110c' }} />
                  </span>
                ),
              },
              {
                key: 'pending',
                label: (
                  <span style={{ fontWeight: 700 }}>
                    ⏳ Pending Approval <Badge count={countPending} overflowCount={99} style={{ backgroundColor: '#fa8c16' }} />
                  </span>
                ),
              },
              {
                key: 'deleted',
                label: (
                  <span style={{ fontWeight: 700 }}>
                    🗑️ Recycle Bin <Badge count={countDeleted} overflowCount={99} style={{ backgroundColor: '#ff4d4f' }} />
                  </span>
                ),
              },
            ]}
          />

          <Input
            prefix={<SearchOutlined style={{ color: '#869486' }} />}
            placeholder="Kee raadisaa magaca ama email-ka…"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 280, borderRadius: 12, backgroundColor: '#0e150f', borderColor: '#234532', color: '#dde5da' }}
          />
        </div>

        {/* Table rendering with horizontal scroll for small mobile screens */}
        <div className="responsive-table-wrapper" style={{ marginTop: 16 }}>
          <Table
            columns={columns}
            dataSource={filteredUsers}
            rowKey="_id"
            loading={loading}
            pagination={{ pageSize: 8 }}
            scroll={{ x: 750 }}
          />
        </div>
      </Card>

      {/* Create User Modal */}
      <Modal
        title={<span style={{ color: '#dde5da', fontWeight: 800 }}>Abuur User Cusub (Admin Creation)</span>}
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreateUserSubmit} style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label={<span style={{ color: '#dde5da' }}>Magaca Buuxa</span>}
            rules={[{ required: true, message: 'Fadlan geli magaca buuxa' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="e.g. Ahmed Ali" size="large" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Form.Item
            name="email"
            label={<span style={{ color: '#dde5da' }}>Email Address</span>}
            rules={[
              { required: true, message: 'Fadlan geli email' },
              { type: 'email', message: 'Email-ku waa inuu sax yahay' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="user@example.com" size="large" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span style={{ color: '#dde5da' }}>Password</span>}
            rules={[
              { required: true, message: 'Fadlan geli password' },
              { min: 6, message: 'Password-ku waa inuu 6 xaraf ka badan yahay' },
            ]}
          >
            <Input.Password placeholder="******" size="large" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Form.Item
            name="role"
            label={<span style={{ color: '#dde5da' }}>Role</span>}
            initialValue="user"
          >
            <Select size="large" style={{ borderRadius: 10 }}>
              <Select.Option value="user">👤 Standard User</Select.Option>
              <Select.Option value="admin">👑 Super Admin</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={createLoading}
              block
              size="large"
              style={{ borderRadius: 12, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 }}
            >
              Abuur & Approve Gareey User-ka
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Users;
