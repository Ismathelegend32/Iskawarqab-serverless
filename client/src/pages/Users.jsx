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
  EditOutlined,
  KeyOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import { userService } from '../services/api';

const Users = ({ activeUser, onSelectActiveUser }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'pending' | 'deleted'

  // Create User Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createForm] = Form.useForm();

  // Edit User Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm] = Form.useForm();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getAll('all');
      const uList = Array.isArray(data) ? data : (data?.data || data?.users || []);
      setUsers(uList);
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
  const uArray = Array.isArray(users) ? users : [];

  const filteredUsers = uArray.filter((u) => {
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

  const countPending = uArray.filter((u) => !u.isDeleted && !u.isApproved).length;
  const countDeleted = uArray.filter((u) => Boolean(u.isDeleted)).length;
  const countActive = uArray.filter((u) => !u.isDeleted && u.isApproved).length;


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

  // Open Edit User Modal
  const openEditModal = (user) => {
    setEditingUser(user);
    editForm.setFieldsValue({
      name: user.name,
      email: user.email,
      role: user.role || 'user',
      isApproved: user.isApproved !== undefined ? user.isApproved : true,
      password: '',
    });
    setEditModalOpen(true);
  };

  // Submit Edit User
  const handleEditUserSubmit = async (values) => {
    setEditLoading(true);
    try {
      const payload = {
        name: values.name,
        email: values.email,
        role: values.role,
        isApproved: values.isApproved,
      };
      if (values.password && values.password.trim()) {
        payload.password = values.password.trim();
      }

      await userService.update(editingUser._id, payload);
      message.success(`Xogta ${values.name} waa la cusbooneysiiyay!`);
      setEditModalOpen(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      console.error('Failed to update user:', err);
      message.error(err.response?.data?.error || 'Cillad ayaa ka dhacday cusbooneysiinta user-ka');
    } finally {
      setEditLoading(false);
    }
  };

  const handleCreateUserSubmit = async (values) => {
    setCreateLoading(true);
    try {
      await userService.create({
        ...values,
        isApproved: true,
      });
      message.success('User cusub ayaa la abuuray si guul leh!');
      createForm.resetFields();
      setCreateModalOpen(false);
      fetchUsers();
    } catch (err) {
      console.error('Failed to create user:', err);
      message.error(err.response?.data?.error || 'Cillad ayaa ka dhacday abuurista user-ka');
    } finally {
      setCreateLoading(false);
    }
  };

  // Table Columns
  const columns = [
    {
      title: 'User Profile',
      key: 'user',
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

              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => openEditModal(record)}
                style={{ borderRadius: 8, borderColor: '#38bdf8', color: '#38bdf8', backgroundColor: 'rgba(56, 189, 248, 0.08)' }}
              >
                Edit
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

        // Active user actions (Edit + Recycle Bin)
        return (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => openEditModal(record)}
              style={{ borderRadius: 8, borderColor: '#38bdf8', color: '#38bdf8', backgroundColor: 'rgba(56, 189, 248, 0.08)', fontWeight: 700 }}
            >
              Edit User
            </Button>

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
      {/* Header section */}
      <div className="responsive-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CrownOutlined style={{ color: '#4ade80', fontSize: 24 }} />
            <h1 className="responsive-header-title" style={{ fontSize: 26, fontWeight: 800, color: '#dde5da', margin: 0 }}>
              Super Admin User Control Panel
            </h1>
          </div>
          <p style={{ color: '#bccabb', fontSize: 14, marginTop: 4 }}>
            Kala maamul approval-ka users-ka, role-yada, edit xogta, iyo Recycle Bin.
          </p>
        </div>

        <Button
          type="primary"
          icon={<UserAddOutlined />}
          size="large"
          onClick={() => setCreateModalOpen(true)}
          style={{
            borderRadius: 14,
            backgroundColor: '#4ade80',
            color: '#06110c',
            fontWeight: 800,
          }}
        >
          Add New User
        </Button>
      </div>

      {/* Main Glassmorphic Card */}
      <Card
        className="glass-panel"
        style={{
          borderRadius: 24,
          background: 'linear-gradient(135deg, rgba(14, 21, 15, 0.95) 0%, rgba(6, 17, 12, 0.98) 100%)',
          border: '1px solid rgba(74, 222, 128, 0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 16 }}>
          {/* Custom Navigation Tabs */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveTab('active')}
              style={{
                padding: '8px 16px',
                borderRadius: 12,
                border: 'none',
                backgroundColor: activeTab === 'active' ? 'rgba(74, 222, 128, 0.15)' : 'transparent',
                color: activeTab === 'active' ? '#4ade80' : '#bccabb',
                fontWeight: activeTab === 'active' ? 700 : 500,
                fontSize: 14,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircleOutlined /> Active Users <Badge count={countActive} overflowCount={99} style={{ backgroundColor: '#4ade80', color: '#06110c' }} />
            </button>

            <button
              onClick={() => setActiveTab('pending')}
              style={{
                padding: '8px 16px',
                borderRadius: 12,
                border: 'none',
                backgroundColor: activeTab === 'pending' ? 'rgba(250, 204, 21, 0.15)' : 'transparent',
                color: activeTab === 'pending' ? '#facc15' : '#bccabb',
                fontWeight: activeTab === 'pending' ? 700 : 500,
                fontSize: 14,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <ExclamationCircleOutlined /> Pending Approval <Badge count={countPending} overflowCount={99} style={{ backgroundColor: '#facc15', color: '#06110c' }} />
            </button>

            <button
              onClick={() => setActiveTab('deleted')}
              style={{
                padding: '8px 16px',
                borderRadius: 12,
                border: 'none',
                backgroundColor: activeTab === 'deleted' ? 'rgba(255, 77, 79, 0.15)' : 'transparent',
                color: activeTab === 'deleted' ? '#ff4d4f' : '#bccabb',
                fontWeight: activeTab === 'deleted' ? 700 : 500,
                fontSize: 14,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <RestOutlined /> Recycle Bin <Badge count={countDeleted} overflowCount={99} style={{ backgroundColor: '#ff4d4f', color: '#ffffff' }} />
            </button>
          </div>

          {/* Search Bar */}
          <Input
            prefix={<SearchOutlined style={{ color: '#869486' }} />}
            placeholder="Kee raadisaa magaca ama email-ka..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{
              width: 260,
              borderRadius: 12,
              backgroundColor: '#06110c',
              borderColor: '#234532',
              color: '#dde5da',
            }}
          />
        </div>

        {/* Users Table */}
        <Table
          columns={columns}
          dataSource={filteredUsers}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 8 }}
          scroll={{ x: 800 }}
          style={{
            backgroundColor: 'transparent',
          }}
        />
      </Card>

      {/* ── CREATE USER MODAL ── */}
      <Modal
        title={<span style={{ color: '#4ade80', fontWeight: 800 }}>➕ Abuur User Cusub</span>}
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        footer={null}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreateUserSubmit} style={{ marginTop: 16 }}>
          <Form.Item label="Magaca Buuxa" name="name" rules={[{ required: true, message: 'Fadlan geli magaca' }]}>
            <Input prefix={<UserOutlined />} placeholder="e.g. Ali Ahmed" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Fadlan geli email sax ah' }]}>
            <Input prefix={<MailOutlined />} placeholder="ali@example.com" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Form.Item label="Password" name="password" rules={[{ required: true, min: 6, message: 'Password-ku waa inuu 6 ka badan yahay' }]}>
            <Input.Password placeholder="******" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Form.Item label="Role-ka User-ka" name="role" initialValue="user">
            <Select style={{ borderRadius: 10 }}>
              <Select.Option value="user">👤 Standard User</Select.Option>
              <Select.Option value="admin">👑 Super Admin</Select.Option>
            </Select>
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <Button onClick={() => setCreateModalOpen(false)} style={{ borderRadius: 10 }}>
              Kansal
            </Button>
            <Button type="primary" htmlType="submit" loading={createLoading} style={{ backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800, borderRadius: 10 }}>
              Abuur User-ka
            </Button>
          </div>
        </Form>
      </Modal>

      {/* ── EDIT USER MODAL ── */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#38bdf8' }}>
            <EditOutlined />
            <span style={{ fontWeight: 800 }}>Cusbooneysii Xogta User-ka ({editingUser?.name})</span>
          </div>
        }
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditUserSubmit} style={{ marginTop: 16 }}>
          <Form.Item label="Magaca Buuxa" name="name" rules={[{ required: true, message: 'Fadlan geli magaca' }]}>
            <Input prefix={<UserOutlined />} placeholder="e.g. Ali Ahmed" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Fadlan geli email sax ah' }]}>
            <Input prefix={<MailOutlined />} placeholder="ali@example.com" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Form.Item label="Password Cusub (Hadii aad rabto in aad beddesho shuruud ma aha)" name="password">
            <Input.Password prefix={<KeyOutlined />} placeholder="Geli password cusub..." style={{ borderRadius: 10 }} />
          </Form.Item>

          <Form.Item label="Role-ka User-ka" name="role" rules={[{ required: true }]}>
            <Select style={{ borderRadius: 10 }}>
              <Select.Option value="user">👤 Standard User</Select.Option>
              <Select.Option value="admin">👑 Super Admin</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item label="Approval Status" name="isApproved">
            <Select style={{ borderRadius: 10 }}>
              <Select.Option value={true}>🟢 Approved & Active</Select.Option>
              <Select.Option value={false}>🟡 Pending Approval</Select.Option>
            </Select>
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <Button onClick={() => setEditModalOpen(false)} style={{ borderRadius: 10 }}>
              Kansal
            </Button>
            <Button type="primary" htmlType="submit" loading={editLoading} icon={<SaveOutlined />} style={{ backgroundColor: '#38bdf8', color: '#06110c', fontWeight: 800, borderRadius: 10 }}>
              Kaydi Isbeddelka
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Users;
