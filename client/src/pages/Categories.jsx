import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Card, Tag, Popconfirm, Segmented } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, TagsOutlined, UserOutlined } from '@ant-design/icons';
import { categoryService, userService } from '../services/api';

const { Option } = Select;

const Categories = ({ currentUser }) => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [viewScope, setViewScope] = useState('mine'); // 'mine' | 'all'
  const [form] = Form.useForm();

  const isAdmin = currentUser?.role === 'admin';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [catData, userData] = await Promise.all([
        categoryService.getAll(),
        userService.getAll(),
      ]);
      setCategories(Array.isArray(catData) ? catData : (catData?.data || catData?.categories || []));
      setUsers(Array.isArray(userData) ? userData : (userData?.data || userData?.users || []));
    } catch (err) {
      message.error('Cillad ayaa dhacday markii la soo jiidayay categories-ka');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter categories by user scope
  const catList = Array.isArray(categories) ? categories : [];
  const displayCategories = catList.filter((c) => {
    if (!isAdmin || viewScope === 'mine') {
      const cUserId = typeof c.userId === 'object' ? c.userId?._id : c.userId;
      return String(cUserId) === String(currentUser?._id);
    }
    return true; // Admin viewing 'all'
  });


  const handleOpenModal = (record = null) => {
    setEditingCategory(record);
    if (record) {
      form.setFieldsValue({
        cat_name: record.cat_name,
        amount: record.amount,
        type: record.type,
        userId: typeof record.userId === 'object' ? record.userId?._id : record.userId,
      });
    } else {
      form.resetFields();
      // Auto-fill logged-in user ID
      form.setFieldsValue({
        userId: currentUser?._id,
        type: 'expense',
      });
    }
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await categoryService.delete(id);
      message.success('Category-ga waa la tirtiray');
      fetchData();
    } catch (err) {
      message.error('Cillad ayaa ka dhacday tirtiridda category-ga');
    }
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      // Ensure userId is assigned to logged-in user if not provided
      const payload = {
        ...values,
        userId: values.userId || currentUser?._id,
      };

      if (editingCategory) {
        await categoryService.update(editingCategory._id, payload);
        message.success('Category-ga si guul leh ayaa loo cusbooneysiiyay');
      } else {
        await categoryService.create(payload);
        message.success('Category cusub ayaa la abuuray');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Cillad ayaa ka dhacday kaydinta category-ga');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: 'Category Name',
      dataIndex: 'cat_name',
      key: 'cat_name',
      render: (name) => <span style={{ fontWeight: 700, color: '#dde5da' }}>{name}</span>,
    },
    {
      title: 'Amount ($)',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => <span style={{ color: '#4ade80', fontWeight: 800 }}>${amount}</span>,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        const color = type === 'income' ? 'success' : type === 'expense' ? 'error' : 'warning';
        const label = type === 'income' ? 'Dakhli (Income)' : type === 'expense' ? 'Kharash (Expense)' : 'Dhigasho (Savings)';
        return <Tag color={color} style={{ borderRadius: 10, padding: '2px 10px', fontWeight: 700 }}>{label}</Tag>;
      },
    },
    {
      title: 'Owner',
      dataIndex: 'userId',
      key: 'userId',
      render: (userIdVal) => {
        const uId = typeof userIdVal === 'object' ? userIdVal?._id : userIdVal;
        const userObj = users.find((u) => String(u._id) === String(uId)) || (typeof userIdVal === 'object' ? userIdVal : null);
        const name = userObj ? userObj.name : 'Unknown';
        const isSelf = String(uId) === String(currentUser?._id);
        return (
          <span style={{ color: isSelf ? '#4ade80' : '#bccabb', fontWeight: isSelf ? 700 : 400 }}>
            {name} {isSelf && '(You)'}
          </span>
        );
      },
    },
    {
      title: 'Actions',
      key: 'action',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            type="text"
            icon={<EditOutlined style={{ color: '#4ade80' }} />}
            onClick={() => handleOpenModal(record)}
          >
            Edit
          </Button>

          <Popconfirm
            title="Ma sigee tahay inaa tirtirto category-kan?"
            onConfirm={() => handleDelete(record._id)}
            okText="Haa, Tirtir"
            cancelText="Kansal"
          >
            <Button danger type="text" icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Responsive Header container */}
      <div className="responsive-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <TagsOutlined style={{ color: '#4ade80', fontSize: 24 }} />
            <h1 className="responsive-header-title" style={{ fontSize: 26, fontWeight: 800, color: '#dde5da', margin: 0 }}>
              Categories Management
            </h1>
          </div>
          <p style={{ color: '#bccabb', fontSize: 14, marginTop: 4 }}>
            Saafee oo habayso qeybaha dakhliga, kharasaadka iyo dhigashada.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {isAdmin && (
            <Segmented
              options={[
                { label: 'My Categories', value: 'mine' },
                { label: 'System All', value: 'all' },
              ]}
              value={viewScope}
              onChange={setViewScope}
              style={{ backgroundColor: '#0e150f', padding: 4 }}
            />
          )}

          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => handleOpenModal()}
            style={{ borderRadius: 12, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 }}
          >
            + Ku Dar Category
          </Button>
        </div>
      </div>

      <Card className="glass-panel" style={{ borderRadius: 20, padding: 12 }}>
        <div className="responsive-table-wrapper">
          <Table
            columns={columns}
            dataSource={displayCategories}
            rowKey="_id"
            loading={loading}
            pagination={{ pageSize: 8 }}
            scroll={{ x: 650 }}
          />
        </div>
      </Card>

      {/* Category Modal */}
      <Modal
        title={
          <span style={{ color: '#4ade80', fontWeight: 700 }}>
            {editingCategory ? 'Wax Ka Badal Category' : 'Abuur Category Cusub'}
          </span>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Form.Item
            name="cat_name"
            label={<span style={{ color: '#dde5da' }}>Magaca Category-ga</span>}
            rules={[{ required: true, message: 'Fadlan geli magaca category-ga' }]}
          >
            <Input placeholder="e.g. Groceries, Salary, Utilities" size="large" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Form.Item
            name="amount"
            label={<span style={{ color: '#dde5da' }}>Amount ($)</span>}
            rules={[{ required: true, message: 'Fadlan geli amount' }]}
          >
            <InputNumber style={{ width: '100%', borderRadius: 10 }} size="large" prefix="$" min={0} />
          </Form.Item>

          <Form.Item
            name="type"
            label={<span style={{ color: '#dde5da' }}>Nooca (Type)</span>}
            rules={[{ required: true, message: 'Fadlan dooro nooca category-ga' }]}
          >
            <Select placeholder="Dooro type" size="large" style={{ borderRadius: 10 }}>
              <Option value="income">Income (Dakhli)</Option>
              <Option value="expense">Expense (Kharash)</Option>
              <Option value="savings">Savings (Dhigasho)</Option>
            </Select>
          </Form.Item>

          {/* User selector: Only shown to Super Admin if needed. Automatically hidden & set for regular users! */}
          {isAdmin ? (
            <Form.Item
              name="userId"
              label={<span style={{ color: '#dde5da' }}>User-ka leh (Admin Only Control)</span>}
              rules={[{ required: true, message: 'Fadlan dooro user' }]}
            >
              <Select placeholder="Dooro user" size="large" style={{ borderRadius: 10 }}>
                {users.map((u) => (
                  <Option key={u._id} value={u._id}>
                    {u.name} ({u.email})
                  </Option>
                ))}
              </Select>
            </Form.Item>
          ) : (
            // Hidden input carrying currentUser._id for regular users
            <Form.Item name="userId" hidden initialValue={currentUser?._id}>
              <Input />
            </Form.Item>
          )}

          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              block
              size="large"
              style={{ borderRadius: 12, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 }}
            >
              {editingCategory ? 'Cusbooneysii' : 'Kaydi Category'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Categories;
