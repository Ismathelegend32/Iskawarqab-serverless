import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, InputNumber, Select, message, Card, Tag, Input, Popconfirm, Segmented } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, SwapOutlined, CameraOutlined } from '@ant-design/icons';
import { transactionService, categoryService, userService } from '../services/api';
import ReceiptScannerModal from '../components/ReceiptScannerModal';

const { Option } = Select;

const Transactions = ({ currentUser }) => {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [viewScope, setViewScope] = useState('mine');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const isAdmin = currentUser?.role === 'admin';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [transData, catData, userData] = await Promise.all([
        transactionService.getAll(),
        categoryService.getAll(),
        userService.getAll(),
      ]);
      setTransactions(Array.isArray(transData) ? transData : (transData?.data || transData?.transactions || []));
      setCategories(Array.isArray(catData) ? catData : (catData?.data || catData?.categories || []));
      setUsers(Array.isArray(userData) ? userData : (userData?.data || userData?.users || []));
    } catch (err) {
      message.error('Cillad ayaa dhacday markii la soo jiidayay transactions-ka');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter transactions by user scope & search query
  const txList = Array.isArray(transactions) ? transactions : [];
  const catList = Array.isArray(categories) ? categories : [];
  const userList = Array.isArray(users) ? users : [];

  const displayTransactions = txList.filter((t) => {
    const uId = typeof t.userId === 'object' ? t.userId?._id : t.userId;
    if (!isAdmin || viewScope === 'mine') {
      if (String(uId) !== String(currentUser?._id)) return false;
    }
    const catId = typeof t.categoryId === 'object' ? t.categoryId?._id : t.categoryId;
    const cat = catList.find((c) => c._id === catId);
    const user = userList.find((u) => u._id === uId);
    const text = `${t.amount} ${cat?.cat_name || ''} ${user?.name || ''}`.toLowerCase();
    return text.includes(searchText.toLowerCase());
  });


  const handleOpenModal = (record = null) => {
    setEditingTransaction(record);
    if (record) {
      form.setFieldsValue({
        amount: record.amount,
        categoryId: typeof record.categoryId === 'object' ? record.categoryId?._id : record.categoryId,
        userId: typeof record.userId === 'object' ? record.userId?._id : record.userId,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        userId: currentUser?._id,
      });
    }
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await transactionService.delete(id);
      message.success('Transaction-ka waa la tirtiray');
      fetchData();
    } catch (err) {
      message.error('Cillad ayaa ka dhacday tirtiridda transaction-ka');
    }
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        userId: values.userId || currentUser?._id,
      };

      if (editingTransaction) {
        await transactionService.update(editingTransaction._id, payload);
        message.success('Transaction-ka si guul leh ayaa loo cusbooneysiiyay');
      } else {
        await transactionService.create(payload);
        message.success('Transaction cusub ayaa la abuuray');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      message.error('Cillad ayaa ka dhacday kaydinta transaction-ka');
    } finally {
      setSubmitting(false);
    }
  };

  // AntD Table Columns
  const columns = [
    {
      title: 'ID',
      dataIndex: '_id',
      key: '_id',
      render: (id) => <span style={{ color: '#bccabb', fontSize: 12 }}>#{id ? id.slice(-6) : ''}</span>,
    },
    {
      title: 'Amount ($)',
      dataIndex: 'amount',
      key: 'amount',
      sorter: (a, b) => a.amount - b.amount,
      render: (amount, record) => {
        const catId = typeof record.categoryId === 'object' ? record.categoryId?._id : record.categoryId;
        const cat = categories.find((c) => String(c._id) === String(catId)) || record.categoryId;
        const isExpense = typeof cat === 'object' ? cat?.type === 'expense' : false;
        return (
          <span style={{ fontWeight: 800, fontSize: 15, color: isExpense ? '#ffb4ab' : '#4ade80' }}>
            {isExpense ? '-' : '+'}${amount}
          </span>
        );
      },
    },
    {
      title: 'Category',
      dataIndex: 'categoryId',
      key: 'categoryId',
      render: (catVal) => {
        const catId = typeof catVal === 'object' ? catVal?._id : catVal;
        const cat = categories.find((c) => String(c._id) === String(catId)) || (typeof catVal === 'object' ? catVal : null);
        if (!cat) return <Tag color="default">N/A</Tag>;
        const color = cat.type === 'income' ? 'success' : cat.type === 'expense' ? 'error' : 'warning';
        return <Tag color={color} style={{ fontWeight: 700 }}>{cat.cat_name} ({cat.type})</Tag>;
      },
    },
    {
      title: 'User',
      dataIndex: 'userId',
      key: 'userId',
      render: (uVal) => {
        const uId = typeof uVal === 'object' ? uVal?._id : uVal;
        const user = users.find((u) => String(u._id) === String(uId)) || (typeof uVal === 'object' ? uVal : null);
        const name = user ? user.name : 'User';
        const isSelf = String(uId) === String(currentUser?._id);
        return <span style={{ color: isSelf ? '#4ade80' : '#dde5da', fontWeight: isSelf ? 700 : 400 }}>{name} {isSelf && '(You)'}</span>;
      },
    },
    {
      title: 'Date Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => <span style={{ color: '#bccabb', fontSize: 12 }}>{new Date(date || Date.now()).toLocaleDateString()}</span>,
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
            title="Ma dhab ayaa in transaction-kan la tirtiro?"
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
      {/* Responsive Header Container */}
      <div className="responsive-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SwapOutlined style={{ color: '#4ade80', fontSize: 24 }} />
            <h1 className="responsive-header-title" style={{ fontSize: 26, fontWeight: 800, color: '#dde5da', margin: 0 }}>
              Transactions Management
            </h1>
          </div>
          <p style={{ color: '#bccabb', fontSize: 14, marginTop: 4 }}>
            Maamul oo eeg dhammaan lacagaha soo galay ama baxay.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {isAdmin && (
            <Segmented
              options={[
                { label: 'My Transactions', value: 'mine' },
                { label: 'System All', value: 'all' },
              ]}
              value={viewScope}
              onChange={setViewScope}
              style={{ backgroundColor: '#0e150f', padding: 4 }}
            />
          )}

          <Button
            icon={<CameraOutlined />}
            size="large"
            onClick={() => setReceiptModalOpen(true)}
            style={{
              borderRadius: 12,
              borderColor: '#234532',
              backgroundColor: '#0e150f',
              color: '#4ade80',
              fontWeight: 700,
            }}
          >
            Scan Receipt (AI)
          </Button>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => handleOpenModal()}
            style={{ borderRadius: 12, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 }}
          >
            + Ku Dar Transaction
          </Button>
        </div>
      </div>

      <Card className="glass-panel" style={{ borderRadius: 20, padding: 12 }}>
        <div style={{ marginBottom: 20, maxWidth: 360 }}>
          <Input
            placeholder="Raadi transaction..."
            prefix={<SearchOutlined style={{ color: '#869486' }} />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ borderRadius: 12, backgroundColor: '#0e150f', borderColor: '#234532', color: '#dde5da' }}
          />
        </div>

        <div className="responsive-table-wrapper">
          <Table
            columns={columns}
            dataSource={displayTransactions}
            rowKey="_id"
            loading={loading}
            pagination={{ pageSize: 8 }}
            scroll={{ x: 650 }}
          />
        </div>
      </Card>

      {/* Form Modal */}
      <Modal
        title={
          <span style={{ color: '#4ade80', fontWeight: 700 }}>
            {editingTransaction ? 'Wax Ka Badal Transaction' : 'Abuur Transaction Cusub'}
          </span>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Form.Item
            name="amount"
            label={<span style={{ color: '#dde5da' }}>Amount ($)</span>}
            rules={[{ required: true, message: 'Fadlan geli amount' }]}
          >
            <InputNumber style={{ width: '100%', borderRadius: 10 }} size="large" prefix="$" min={0} />
          </Form.Item>

          <Form.Item
            name="categoryId"
            label={<span style={{ color: '#dde5da' }}>Category</span>}
            rules={[{ required: true, message: 'Fadlan dooro category' }]}
          >
            <Select placeholder="Dooro category" size="large" style={{ borderRadius: 10 }}>
              {categories.map((c) => (
                <Option key={c._id} value={c._id}>
                  {c.cat_name} ({c.type})
                </Option>
              ))}
            </Select>
          </Form.Item>

          {isAdmin ? (
            <Form.Item
              name="userId"
              label={<span style={{ color: '#dde5da' }}>User (Admin Only Control)</span>}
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
              style={{ borderRadius: 12, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 700 }}
            >
              {editingTransaction ? 'Cusbooneysii' : 'Kaydi Transaction'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Receipt Scanner Modal */}
      <ReceiptScannerModal
        visible={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        currentUser={currentUser}
        categories={categories}
        onTransactionAdded={fetchData}
      />
    </div>
  );
};

export default Transactions;
