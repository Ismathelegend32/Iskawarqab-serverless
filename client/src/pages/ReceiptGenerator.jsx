import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, DatePicker, Select, Table, Tag, Row, Col, Divider, Spin, Empty, Form, InputNumber } from 'antd';
import {
  PrinterOutlined,
  FilterOutlined,
  FileTextOutlined,
  CheckCircleFilled,
  DownloadOutlined,
  CalendarOutlined,
  SwapOutlined,
  DollarOutlined,
  ShoppingOutlined,
  BankOutlined,
  ShareAltOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { transactionService, categoryService } from '../services/api';

const { RangePicker } = DatePicker;
const { Option } = Select;

const ReceiptGenerator = ({ currentUser }) => {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);

  // Filter States
  const [datePreset, setDatePreset] = useState('30d');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [customDateRange, setCustomDateRange] = useState(null);

  const receiptRef = useRef();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [transRes, catRes] = await Promise.allSettled([
        transactionService.getAll(),
        categoryService.getAll(),
      ]);
      if (transRes.status === 'fulfilled') {
        const val = transRes.value;
        const txList = Array.isArray(val) ? val : (val?.data || val?.transactions || []);
        setTransactions(txList);
      }
      if (catRes.status === 'fulfilled') {
        const val = catRes.value;
        const catList = Array.isArray(val) ? val : (val?.data || val?.categories || []);
        setCategories(catList);
      }
    } catch (err) {
      console.error('Error fetching data for receipt generator:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter transactions according to current user & selected filters
  const txArray = Array.isArray(transactions) ? transactions : [];
  const userTransactions = txArray.filter((t) => {
    const tUserId = typeof t.userId === 'object' ? t.userId?._id : t.userId;
    if (currentUser?.role !== 'admin') {
      return String(tUserId) === String(currentUser?._id);
    }
    return true;
  });


  const filteredTransactions = userTransactions.filter((t) => {
    const catId = typeof t.categoryId === 'object' ? t.categoryId?._id : t.categoryId;
    const cat = categories.find((c) => String(c._id) === String(catId)) || (typeof t.categoryId === 'object' ? t.categoryId : null);

    // Type filter
    if (selectedType !== 'all') {
      if (cat && cat.type !== selectedType) return false;
    }

    // Category filter
    if (selectedCategory !== 'all') {
      if (String(catId) !== String(selectedCategory)) return false;
    }

    // Date preset filter
    const txDate = new Date(t.createdAt || Date.now());
    const now = new Date();

    if (datePreset === '7d') {
      const past7 = new Date(now.setDate(now.getDate() - 7));
      if (txDate < past7) return false;
    } else if (datePreset === '30d') {
      const past30 = new Date(now.setDate(now.getDate() - 30));
      if (txDate < past30) return false;
    } else if (datePreset === 'custom' && customDateRange && customDateRange.length === 2) {
      const start = customDateRange[0].startOf('day').toDate();
      const end = customDateRange[1].endOf('day').toDate();
      if (txDate < start || txDate > end) return false;
    }

    return true;
  });

  // Calculate totals
  const totalIncome = filteredTransactions.reduce((sum, t) => {
    const catId = typeof t.categoryId === 'object' ? t.categoryId?._id : t.categoryId;
    const cat = categories.find((c) => String(c._id) === String(catId)) || (typeof t.categoryId === 'object' ? t.categoryId : null);
    if (cat?.type === 'income') return sum + (t.amount || 0);
    return sum;
  }, 0);

  const totalExpense = filteredTransactions.reduce((sum, t) => {
    const catId = typeof t.categoryId === 'object' ? t.categoryId?._id : t.categoryId;
    const cat = categories.find((c) => String(c._id) === String(catId)) || (typeof t.categoryId === 'object' ? t.categoryId : null);
    if (cat?.type === 'expense' || !cat) return sum + (t.amount || 0);
    return sum;
  }, 0);

  const netTotal = totalIncome - totalExpense;

  const handlePrint = () => {
    window.print();
  };

  const receiptId = `IKW-REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const currentDateFormatted = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const columns = [
    {
      title: '#',
      render: (_, __, index) => <span style={{ color: '#bccabb' }}>{index + 1}</span>,
      width: 40,
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d) => <span style={{ fontSize: 12 }}>{new Date(d || Date.now()).toLocaleDateString()}</span>,
    },
    {
      title: 'Category / Title',
      key: 'category',
      render: (_, record) => {
        const catId = typeof record.categoryId === 'object' ? record.categoryId?._id : record.categoryId;
        const cat = categories.find((c) => String(c._id) === String(catId)) || (typeof record.categoryId === 'object' ? record.categoryId : null);
        return (
          <span style={{ fontWeight: 700, color: '#ffffff' }}>
            {cat ? cat.cat_name : 'General Transaction'}
          </span>
        );
      },
    },
    {
      title: 'Type',
      key: 'type',
      render: (_, record) => {
        const catId = typeof record.categoryId === 'object' ? record.categoryId?._id : record.categoryId;
        const cat = categories.find((c) => String(c._id) === String(catId)) || (typeof record.categoryId === 'object' ? record.categoryId : null);
        const isExpense = cat?.type === 'expense';
        return (
          <Tag color={isExpense ? 'error' : 'success'} style={{ borderRadius: 6, fontWeight: 700 }}>
            {(cat?.type || 'expense').toUpperCase()}
          </Tag>
        );
      },
    },
    {
      title: 'Amount ($)',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      render: (amt, record) => {
        const catId = typeof record.categoryId === 'object' ? record.categoryId?._id : record.categoryId;
        const cat = categories.find((c) => String(c._id) === String(catId)) || (typeof record.categoryId === 'object' ? record.categoryId : null);
        const isExpense = cat?.type === 'expense';
        return (
          <span style={{ fontWeight: 800, color: isExpense ? '#ffb4ab' : '#4ade80', fontSize: 14 }}>
            {isExpense ? '-' : '+'}${amt?.toFixed(2)} USD
          </span>
        );
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* CSS for print mode */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-receipt-area, #printable-receipt-area * {
            visibility: visible;
          }
          #printable-receipt-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: #ffffff !important;
            color: #000000 !important;
            padding: 20px !important;
          }
          .no-print {
            display: none !important;
          }
          .printable-card {
            border: 2px solid #000000 !important;
            color: #000000 !important;
            background: #ffffff !important;
            box-shadow: none !important;
          }
          .printable-text {
            color: #000000 !important;
          }
        }
      `}</style>

      {/* Top Header & Filter Controls Bar */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileTextOutlined style={{ color: '#4ade80' }} /> Receipt & Statement Generator
          </h1>
          <p style={{ color: '#bccabb', fontSize: 14, marginTop: 4 }}>
            Filter transaction data, generate an official receipt statement, and print or download PDF.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <Button
            type="primary"
            icon={<PrinterOutlined />}
            size="large"
            onClick={handlePrint}
            style={{
              borderRadius: 12,
              backgroundColor: '#4ade80',
              color: '#06110c',
              fontWeight: 800,
              boxShadow: '0 0 20px rgba(74, 222, 128, 0.3)',
            }}
          >
            🖨️ Print / Save PDF
          </Button>
        </div>
      </div>

      {/* Filter Options Panel */}
      <Card
        className="glass-panel no-print"
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#dde5da', fontWeight: 700 }}>
            <FilterOutlined style={{ color: '#4ade80' }} />
            <span>Filter Transaction Data</span>
          </div>
        }
        style={{ borderRadius: 20 }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8} md={6}>
            <div style={{ fontSize: 12, color: '#bccabb', fontWeight: 700, marginBottom: 6 }}>DATE PRESET</div>
            <Select
              value={datePreset}
              onChange={(val) => setDatePreset(val)}
              style={{ width: '100%' }}
              size="large"
            >
              <Option value="all">All Time</Option>
              <Option value="7d">Last 7 Days</Option>
              <Option value="30d">Last 30 Days (This Month)</Option>
              <Option value="custom">Custom Date Range</Option>
            </Select>
          </Col>

          {datePreset === 'custom' && (
            <Col xs={24} sm={8} md={6}>
              <div style={{ fontSize: 12, color: '#bccabb', fontWeight: 700, marginBottom: 6 }}>CUSTOM RANGE</div>
              <RangePicker
                style={{ width: '100%' }}
                size="large"
                onChange={(dates) => setCustomDateRange(dates)}
              />
            </Col>
          )}

          <Col xs={24} sm={8} md={6}>
            <div style={{ fontSize: 12, color: '#bccabb', fontWeight: 700, marginBottom: 6 }}>TRANSACTION TYPE</div>
            <Select
              value={selectedType}
              onChange={(val) => setSelectedType(val)}
              style={{ width: '100%' }}
              size="large"
            >
              <Option value="all">All Types (Income & Expense)</Option>
              <Option value="expense">Expenses Only</Option>
              <Option value="income">Income Only</Option>
            </Select>
          </Col>

          <Col xs={24} sm={8} md={6}>
            <div style={{ fontSize: 12, color: '#bccabb', fontWeight: 700, marginBottom: 6 }}>CATEGORY</div>
            <Select
              value={selectedCategory}
              onChange={(val) => setSelectedCategory(val)}
              style={{ width: '100%' }}
              size="large"
            >
              <Option value="all">All Categories</Option>
              {categories.map((c) => (
                <Option key={c._id} value={c._id}>
                  {c.cat_name} ({c.type})
                </Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      {/* Printable Receipt & Statement Document View */}
      {loading ? (
        <div style={{ padding: 60, textAlign: 'center' }}>
          <Spin size="large" />
        </div>
      ) : (
        <div id="printable-receipt-area">
          <Card
            className="printable-card glass-panel"
            style={{
              borderRadius: 24,
              border: '2px solid rgba(74, 222, 128, 0.4)',
              background: 'linear-gradient(135deg, rgba(14, 21, 15, 0.98) 0%, rgba(6, 17, 12, 0.95) 100%)',
              padding: 12,
            }}
          >
            {/* Statement Header Branding */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: '#4ade80',
                      color: '#06110c',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      fontWeight: 900,
                    }}
                  >
                    IK
                  </div>
                  <div>
                    <h2 className="printable-text" style={{ fontSize: 24, fontWeight: 900, color: '#ffffff', margin: 0, letterSpacing: '-0.02em' }}>
                      ISKAWARQAB
                    </h2>
                    <span style={{ fontSize: 12, color: '#4ade80', fontWeight: 700 }}>OFFICIAL FINANCIAL RECEIPT & STATEMENT</span>
                  </div>
                </div>
                <div className="printable-text" style={{ color: '#bccabb', fontSize: 12, marginTop: 8 }}>
                  Personal Finance & Cash Flow Management
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <Tag color="gold" style={{ fontSize: 13, fontWeight: 800, padding: '4px 12px', borderRadius: 8 }}>
                  {receiptId}
                </Tag>
                <div className="printable-text" style={{ fontSize: 12, color: '#bccabb', marginTop: 6 }}>
                  Issued: {currentDateFormatted}
                </div>
                <div className="printable-text" style={{ fontSize: 12, color: '#4ade80', fontWeight: 700, marginTop: 2 }}>
                  Status: Verified & Audit Cleared ✓
                </div>
              </div>
            </div>

            <Divider style={{ borderColor: '#234532', margin: '20px 0' }} />

            {/* Account Details & Filter Summary */}
            <Row gutter={[16, 16]}>
              <Col xs={12} sm={6}>
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700 }}>ACCOUNT HOLDER</div>
                <div className="printable-text" style={{ fontSize: 15, fontWeight: 800, color: '#ffffff', marginTop: 2 }}>
                  {currentUser?.name || 'Ismacil Dahir'}
                </div>
                <div className="printable-text" style={{ fontSize: 12, color: '#bccabb' }}>{currentUser?.email}</div>
              </Col>

              <Col xs={12} sm={6}>
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700 }}>PERIOD FILTER</div>
                <div className="printable-text" style={{ fontSize: 14, fontWeight: 700, color: '#dde5da', marginTop: 2 }}>
                  {datePreset === 'all' ? 'All Time' : datePreset === '7d' ? 'Last 7 Days' : datePreset === '30d' ? 'Last 30 Days' : 'Custom Range'}
                </div>
              </Col>

              <Col xs={12} sm={6}>
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700 }}>TOTAL TRANSACTIONS</div>
                <div className="printable-text" style={{ fontSize: 16, fontWeight: 900, color: '#4ade80', marginTop: 2 }}>
                  {filteredTransactions.length} Items
                </div>
              </Col>

              <Col xs={12} sm={6}>
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700 }}>NET STATEMENT BALANCE</div>
                <div className="printable-text" style={{ fontSize: 18, fontWeight: 900, color: netTotal >= 0 ? '#4ade80' : '#ff4d4f', marginTop: 2 }}>
                  ${netTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </div>
              </Col>
            </Row>

            <Divider style={{ borderColor: '#234532', margin: '20px 0' }} />

            {/* Transactions Table */}
            {filteredTransactions.length === 0 ? (
              <Empty description={<span style={{ color: '#bccabb' }}>Weli ma jiraan xog u dhigma filter-ka aad dooratay</span>} />
            ) : (
              <Table
                dataSource={filteredTransactions}
                columns={columns}
                rowKey="_id"
                pagination={false}
                size="middle"
                style={{ borderRadius: 12 }}
              />
            )}

            {/* Financial Summary & Stamp Footer */}
            <div style={{ marginTop: 24, padding: 18, borderRadius: 16, backgroundColor: 'rgba(74, 222, 128, 0.06)', border: '1px solid rgba(74, 222, 128, 0.2)' }}>
              <Row gutter={[16, 16]} align="middle">
                <Col xs={24} sm={16}>
                  <div style={{ display: 'flex', gap: 24 }}>
                    <div>
                      <span style={{ fontSize: 11, color: '#bccabb' }}>TOTAL INCOMING:</span>
                      <div className="printable-text" style={{ fontSize: 16, fontWeight: 800, color: '#4ade80' }}>
                        +${totalIncome.toFixed(2)} USD
                      </div>
                    </div>
                    <div>
                      <span style={{ fontSize: 11, color: '#bccabb' }}>TOTAL EXPENSES:</span>
                      <div className="printable-text" style={{ fontSize: 16, fontWeight: 800, color: '#ffb4ab' }}>
                        -${totalExpense.toFixed(2)} USD
                      </div>
                    </div>
                  </div>
                </Col>

                <Col xs={24} sm={8} style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-block', padding: '8px 16px', borderRadius: 12, border: '2px dashed #4ade80', color: '#4ade80', fontWeight: 900, fontSize: 12 }}>
                    ✓ ISKAWARQAB VERIFIED STAMP
                  </div>
                </Col>
              </Row>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ReceiptGenerator;
