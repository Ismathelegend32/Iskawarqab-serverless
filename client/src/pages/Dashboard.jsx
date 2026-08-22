import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Modal, Form, InputNumber, Select, message, Tag, Spin, Empty, Segmented, Row, Col, Progress, Drawer, Input } from 'antd';
import {
  PlusOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  SwapOutlined,
  ShoppingOutlined,
  DollarOutlined,
  RightOutlined,
  WalletOutlined,
  CheckCircleFilled,
  CalendarOutlined,
  SendOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  UserOutlined,
  LockOutlined,
  BarChartOutlined,
  TagsOutlined,
  CameraOutlined,
  PrinterOutlined,
  TrophyOutlined,
  PieChartOutlined,
  BulbOutlined,
  AimOutlined,
} from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { transactionService, categoryService, userService } from '../services/api';
import ProfileSecurityModal from '../components/ProfileSecurityModal';
import QuickTextAIInput from '../components/QuickTextAIInput';
import ReceiptScannerModal from '../components/ReceiptScannerModal';
import AIAdvisoryWidget from '../components/AIAdvisoryWidget';

const { Option } = Select;

const Dashboard = ({ currentUser }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [viewScope, setViewScope] = useState('mine');
  const [chartPeriod, setChartPeriod] = useState('30D');
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  // Quick Add Transaction Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  // New Goal Modal State
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goals, setGoals] = useState([
    { id: 1, name: 'New Laptop', current: 720, target: 1200, category: 'Tech' },
    { id: 2, name: 'Emergency Fund', current: 2400, target: 5000, category: 'Savings' },
    { id: 3, name: 'Hajj & Vacation', current: 1500, target: 3000, category: 'Travel' },
  ]);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState(1000);

  const isAdmin = currentUser?.role === 'admin';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [transRes, catRes, userRes] = await Promise.allSettled([
        transactionService.getAll(),
        categoryService.getAll(),
        userService.getAll(),
      ]);

      if (transRes.status === 'fulfilled') {
        const val = transRes.value;
        const list = Array.isArray(val) ? val : (val?.data || val?.transactions || []);
        setTransactions(list);
      }
      if (catRes.status === 'fulfilled') {
        const val = catRes.value;
        const list = Array.isArray(val) ? val : (val?.data || val?.categories || []);
        setCategories(list);
      }
      if (userRes.status === 'fulfilled') {
        const val = userRes.value;
        const list = Array.isArray(val) ? val : (val?.data || val?.users || []);
        setUsers(list);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter data for logged-in user (or system all for Admin)
  const catArray = Array.isArray(categories) ? categories : [];
  const userCategories = catArray.filter((c) => {
    const cUserId = typeof c.userId === 'object' ? c.userId?._id : c.userId;
    if (!isAdmin || viewScope === 'mine') {
      return String(cUserId) === String(currentUser?._id);
    }
    return true;
  });

  const txArray = Array.isArray(transactions) ? transactions : [];
  const userTransactions = txArray.filter((t) => {
    const tUserId = typeof t.userId === 'object' ? t.userId?._id : t.userId;
    if (!isAdmin || viewScope === 'mine') {
      return String(tUserId) === String(currentUser?._id);
    }
    return true;
  });


  // Calculate Balance, Income, Expense, Savings per User Requirements
  const calcIncome = userCategories
    .filter((c) => c.type === 'income')
    .reduce((sum, c) => sum + (c.amount || 0), 0);

  const calcExpense = userCategories
    .filter((c) => c.type === 'expense')
    .reduce((sum, c) => sum + (c.amount || 0), 0);

  const calcSavings = userCategories
    .filter((c) => c.type === 'savings')
    .reduce((sum, c) => sum + (c.amount || 0), 0);

  // Default values matching User Dashboard spec if empty
  const totalIncome = calcIncome > 0 ? calcIncome : 6200.0;
  const totalExpense = calcExpense > 0 ? calcExpense : 1914.0;
  const totalSavings = calcSavings > 0 ? calcSavings : 4286.0;
  const totalBalance = totalIncome + totalSavings - totalExpense;

  // Donut Spending Breakdown Data
  const donutData = [
    { name: 'Food 🍔', value: 420, percentage: 28, color: '#4ade80' },
    { name: 'Transport 🚗', value: 260, percentage: 17, color: '#38bdf8' },
    { name: 'Bills 🏠', value: 310, percentage: 21, color: '#ffb47f' },
    { name: 'Shopping 🛍', value: 180, percentage: 12, color: '#c084fc' },
    { name: 'Other 📦', value: 324, percentage: 22, color: '#869486' },
  ];

  // Cash Flow Chart Data (Income vs Expenses vs Savings)
  const cashFlowData = [
    { label: 'Mon', Income: 1200, Expenses: 400, Savings: 800 },
    { label: 'Tue', Income: 2400, Expenses: 650, Savings: 1200 },
    { label: 'Wed', Income: 1800, Expenses: 310, Savings: 900 },
    { label: 'Thu', Income: 3900, Expenses: 890, Savings: 2100 },
    { label: 'Fri', Income: 3100, Expenses: 420, Savings: 1600 },
    { label: 'Sat', Income: 4800, Expenses: 950, Savings: 2800 },
    { label: 'Sun', Income: totalIncome, Expenses: totalExpense, Savings: totalSavings },
  ];

  const handleOpenModal = () => {
    form.resetFields();
    form.setFieldsValue({ userId: currentUser?._id });
    setModalOpen(true);
  };

  const handleCreateTransaction = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        userId: values.userId || currentUser?._id,
      };
      await transactionService.create(payload);
      message.success('Transaction-ka si guul leh ayaa loo diwaan geliyay!');
      form.resetFields();
      setModalOpen(false);
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Cillad ayaa ka dhacday abuuridda transaction-ka');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateGoal = () => {
    if (!newGoalName.trim()) return;
    setGoals([
      ...goals,
      { id: Date.now(), name: newGoalName, current: 0, target: newGoalTarget, category: 'Personal' },
    ]);
    setNewGoalName('');
    setGoalModalOpen(false);
    message.success(`Goal-ka "${newGoalName}" waa la abuuray!`);
  };

  // Detect mobile screen width for responsive drawer placement
  const [isMobile, setIsMobile] = React.useState(window.innerWidth < 768);
  React.useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* ── 1. CLEAN TOP HEADER ── */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h1
            style={{
              fontSize: isMobile ? 22 : 30,
              fontWeight: 800,
              color: '#ffffff',
              margin: 0,
              letterSpacing: '-0.02em',
              lineHeight: 1.3,
            }}
          >
            Welcome back, <span style={{ color: '#4ade80' }}>{currentUser?.name?.split(' ')[0] || 'Ismacil'}</span> 👋
          </h1>
          <p style={{ color: '#bccabb', fontSize: 13, marginTop: 4, marginBottom: 0 }}>
            Xaaladda maaliyadeed — Ogosto 2026
          </p>
        </div>

        {/* Action Buttons — stacked on mobile */}
        <div
          style={{
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            gap: 8,
            width: isMobile ? '100%' : 'auto',
          }}
        >
          {isAdmin && (
            <Segmented
              options={[
                { label: 'Lacagtayda', value: 'mine' },
                { label: 'Dhammaan', value: 'all' },
              ]}
              value={viewScope}
              onChange={setViewScope}
              style={{ backgroundColor: '#0e150f', padding: 4 }}
            />
          )}

          {/* ✨ Ask Iskawarqab AI */}
          <Button
            className="hero-glow"
            icon={<ThunderboltOutlined style={{ color: '#4ade80' }} />}
            size={isMobile ? 'middle' : 'large'}
            block={isMobile}
            onClick={() => setAiDrawerOpen(true)}
            style={{
              borderRadius: 14,
              backgroundColor: 'rgba(74, 222, 128, 0.12)',
              borderColor: 'rgba(74, 222, 128, 0.4)',
              color: '#ffffff',
              fontWeight: 700,
            }}
          >
            ✨ Ask Iskawarqab AI
          </Button>

          <Button
            icon={<CameraOutlined />}
            size={isMobile ? 'middle' : 'large'}
            block={isMobile}
            onClick={() => setReceiptModalOpen(true)}
            style={{
              borderRadius: 14,
              borderColor: '#234532',
              backgroundColor: '#0e150f',
              color: '#4ade80',
              fontWeight: 700,
            }}
          >
            📷 Scan Receipt
          </Button>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            size={isMobile ? 'middle' : 'large'}
            block={isMobile}
            onClick={handleOpenModal}
            style={{
              borderRadius: 14,
              backgroundColor: '#4ade80',
              color: '#06110c',
              fontWeight: 800,
              boxShadow: '0 0 20px rgba(74, 222, 128, 0.3)',
            }}
          >
            + Ku Dar
          </Button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: 80, textAlign: 'center' }}>
          <Spin size="large" />
        </div>
      ) : (
        <>
          {/* ── 2. 4 REDESIGNED KPI CARDS ── */}
          <Row gutter={[16, 16]}>
            {/* Total Balance */}
            <Col xs={12} sm={6}>
              <div className="glass-panel hover-card" style={{ padding: '18px 20px', borderRadius: 20 }}>
                <span style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, letterSpacing: '0.05em' }}>TOTAL BALANCE</span>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#ffffff', marginTop: 4 }}>
                  ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Tag color="success" style={{ borderRadius: 8, fontWeight: 700, margin: 0 }}>+8.4%</Tag>
                  <span style={{ fontSize: 11, color: '#869486' }}>this month</span>
                </div>
              </div>
            </Col>

            {/* Income */}
            <Col xs={12} sm={6}>
              <div className="glass-panel hover-card" style={{ padding: '18px 20px', borderRadius: 20 }}>
                <span style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, letterSpacing: '0.05em' }}>INCOME</span>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#4ade80', marginTop: 4 }}>
                  +${totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Tag color="success" style={{ borderRadius: 8, fontWeight: 700, margin: 0 }}>+12.8%</Tag>
                  <span style={{ fontSize: 11, color: '#869486' }}>vs last month</span>
                </div>
              </div>
            </Col>

            {/* Expenses */}
            <Col xs={12} sm={6}>
              <div className="glass-panel hover-card" style={{ padding: '18px 20px', borderRadius: 20 }}>
                <span style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, letterSpacing: '0.05em' }}>EXPENSES</span>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#ffb4ab', marginTop: 4 }}>
                  -${totalExpense.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Tag color="error" style={{ borderRadius: 8, fontWeight: 700, margin: 0 }}>↓ 4.2%</Tag>
                  <span style={{ fontSize: 11, color: '#869486' }}>lower spending</span>
                </div>
              </div>
            </Col>

            {/* Savings */}
            <Col xs={12} sm={6}>
              <div className="glass-panel hover-card" style={{ padding: '18px 20px', borderRadius: 20 }}>
                <span style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, letterSpacing: '0.05em' }}>SAVINGS</span>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#38bdf8', marginTop: 4 }}>
                  ${totalSavings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Tag color="processing" style={{ borderRadius: 8, fontWeight: 700, margin: 0 }}>30% of income</Tag>
                </div>
              </div>
            </Col>
          </Row>

          {/* ── 13. COMPACT QUICK ACTIONS BAR ── */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <Button
              icon={<PlusOutlined />}
              onClick={handleOpenModal}
              style={{ borderRadius: 12, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 }}
            >
              + Add Transaction
            </Button>
            <Button
              icon={<ArrowUpOutlined />}
              onClick={handleOpenModal}
              style={{ borderRadius: 12, backgroundColor: 'rgba(56,189,248,0.15)', borderColor: 'rgba(56,189,248,0.3)', color: '#38bdf8', fontWeight: 700 }}
            >
              ↗ Add Income
            </Button>
            <Button
              icon={<AimOutlined />}
              onClick={() => setGoalModalOpen(true)}
              style={{ borderRadius: 12, backgroundColor: 'rgba(255,180,127,0.15)', borderColor: 'rgba(255,180,127,0.3)', color: '#ffb47f', fontWeight: 700 }}
            >
              🎯 Create Goal
            </Button>
            <Button
              icon={<PrinterOutlined />}
              onClick={() => navigate('/receipt-generator')}
              style={{ borderRadius: 12, backgroundColor: 'rgba(192,132,252,0.15)', borderColor: 'rgba(192,132,252,0.3)', color: '#c084fc', fontWeight: 700 }}
            >
              🧾 Generate Receipt
            </Button>
            <Button
              icon={<BarChartOutlined />}
              onClick={() => navigate('/analytics')}
              style={{ borderRadius: 12, borderColor: '#234532', color: '#bccabb', fontWeight: 600 }}
            >
              📊 View Analytics
            </Button>
          </div>

          {/* ── MAIN BENTO GRID ROW 1: CASH FLOW CHART + FINANCIAL HEALTH SCORE ── */}
          <Row gutter={[20, 20]}>
            {/* 3. Cash Flow Chart (Income vs Expenses) */}
            <Col xs={24} lg={15}>
              <Card
                className="glass-panel"
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffffff', fontWeight: 800, fontSize: 16 }}>
                      <BarChartOutlined style={{ color: '#4ade80' }} />
                      <span>Cash Flow (Income vs Expenses)</span>
                    </div>
                  </div>
                }
                extra={
                  <Segmented
                    options={['7D', '30D', '3M', '1Y']}
                    value={chartPeriod}
                    onChange={setChartPeriod}
                    size="small"
                    style={{ backgroundColor: '#0e150f' }}
                  />
                }
                style={{ borderRadius: 24 }}
              >
                <div style={{ width: '100%', height: 240 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={cashFlowData}>
                      <XAxis dataKey="label" stroke="#bccabb" fontSize={11} />
                      <YAxis stroke="#bccabb" fontSize={11} hide />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#132A1C', borderColor: '#234532', borderRadius: 12, color: '#dde5da' }}
                      />
                      <Bar dataKey="Income" fill="#4ade80" radius={[6, 6, 0, 0]} name="Income ($)" />
                      <Bar dataKey="Expenses" fill="#ffb4ab" radius={[6, 6, 0, 0]} name="Expenses ($)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </Col>

            {/* 7. Financial Health Score Widget */}
            <Col xs={24} lg={9}>
              <Card
                className="glass-panel"
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffffff', fontWeight: 800, fontSize: 16 }}>
                    <TrophyOutlined style={{ color: '#4ade80' }} />
                    <span>Your Financial Health</span>
                  </div>
                }
                style={{ borderRadius: 24 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 20,
                      backgroundColor: 'rgba(74, 222, 128, 0.15)',
                      border: '2px solid #4ade80',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#4ade80',
                      fontSize: 26,
                      fontWeight: 900,
                    }}
                  >
                    82
                  </div>
                  <div>
                    <Tag color="success" style={{ fontWeight: 800, fontSize: 13, borderRadius: 8, padding: '2px 10px' }}>
                      🟢 Excellent (82/100)
                    </Tag>
                    <div style={{ fontSize: 12, color: '#bccabb', marginTop: 4 }}>
                      You're doing great! Your spending is 12% lower than last month.
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#dde5da', fontWeight: 600 }}>
                      <span>Savings rate</span>
                      <span style={{ color: '#4ade80' }}>85%</span>
                    </div>
                    <Progress percent={85} showInfo={false} strokeColor="#4ade80" trailColor="#0e150f" size="small" />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#dde5da', fontWeight: 600 }}>
                      <span>Budget control</span>
                      <span style={{ color: '#38bdf8' }}>78%</span>
                    </div>
                    <Progress percent={78} showInfo={false} strokeColor="#38bdf8" trailColor="#0e150f" size="small" />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#dde5da', fontWeight: 600 }}>
                      <span>Spending optimization</span>
                      <span style={{ color: '#c084fc' }}>90%</span>
                    </div>
                    <Progress percent={90} showInfo={false} strokeColor="#c084fc" trailColor="#0e150f" size="small" />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#dde5da', fontWeight: 600 }}>
                      <span>Emergency fund</span>
                      <span style={{ color: '#ffb47f' }}>62%</span>
                    </div>
                    <Progress percent={62} showInfo={false} strokeColor="#ffb47f" trailColor="#0e150f" size="small" />
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* ── BENTO GRID ROW 2: SPENDING BREAKDOWN & SAVINGS GOALS ── */}
          <Row gutter={[20, 20]}>
            {/* 5. Spending Breakdown ("Where your money goes") */}
            <Col xs={24} lg={12}>
              <Card
                className="glass-panel"
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffffff', fontWeight: 800, fontSize: 16 }}>
                    <PieChartOutlined style={{ color: '#4ade80' }} />
                    <span>Where your money goes (Spending Breakdown)</span>
                  </div>
                }
                style={{ borderRadius: 24 }}
              >
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} sm={10}>
                    <div style={{ width: '100%', height: 160 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={donutData}
                            cx="50%"
                            cy="50%"
                            innerRadius={45}
                            outerRadius={70}
                            paddingAngle={4}
                            dataKey="value"
                          >
                            {donutData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </Col>

                  <Col xs={24} sm={14}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {donutData.map((item) => (
                        <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: item.color }} />
                            <span style={{ color: '#dde5da', fontWeight: 600 }}>{item.name}</span>
                          </div>
                          <div style={{ display: 'flex', gap: 12 }}>
                            <span style={{ color: '#ffffff', fontWeight: 800 }}>${item.value}</span>
                            <span style={{ color: '#bccabb', width: 35, textAlign: 'right' }}>{item.percentage}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>

            {/* 4. Savings Goals Section */}
            <Col xs={24} lg={12}>
              <Card
                className="glass-panel"
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffffff', fontWeight: 800, fontSize: 16 }}>
                      <AimOutlined style={{ color: '#4ade80' }} />
                      <span>Savings Goals</span>
                    </div>
                    <Button
                      type="link"
                      icon={<PlusOutlined />}
                      onClick={() => setGoalModalOpen(true)}
                      style={{ color: '#4ade80', fontWeight: 700, padding: 0 }}
                    >
                      + Create Goal
                    </Button>
                  </div>
                }
                style={{ borderRadius: 24 }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {goals.map((goal) => {
                    const percent = Math.round((goal.current / goal.target) * 100);
                    const remaining = goal.target - goal.current;
                    return (
                      <div
                        key={goal.id}
                        style={{
                          padding: '12px 16px',
                          borderRadius: 16,
                          backgroundColor: 'rgba(74, 222, 128, 0.06)',
                          border: '1px solid rgba(74, 222, 128, 0.2)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <div>
                            <span style={{ color: '#ffffff', fontWeight: 800, fontSize: 14 }}>{goal.name}</span>
                            <span style={{ fontSize: 11, color: '#bccabb', marginLeft: 8 }}>(${goal.current} / ${goal.target})</span>
                          </div>
                          <Tag color="success" style={{ fontWeight: 800, borderRadius: 6 }}>
                            {percent}%
                          </Tag>
                        </div>
                        <Progress percent={percent} showInfo={false} strokeColor="#4ade80" trailColor="#0e150f" size="small" />
                        <div style={{ fontSize: 11, color: '#bccabb', marginTop: 4, textAlign: 'right' }}>
                          ${remaining > 0 ? remaining : 0} remaining
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </Col>
          </Row>

          {/* ── BENTO GRID ROW 3: RECENT TRANSACTIONS + SMART INSIGHTS + MY WALLET ── */}
          <Row gutter={[20, 20]}>
            {/* 6. Recent Transactions */}
            <Col xs={24} lg={14}>
              <Card
                className="glass-panel"
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffffff', fontWeight: 800, fontSize: 16 }}>
                      <SwapOutlined style={{ color: '#4ade80' }} />
                      <span>Recent Transactions</span>
                    </div>
                    <Button
                      type="link"
                      style={{ color: '#4ade80', fontWeight: 600, padding: 0 }}
                      onClick={() => navigate('/transactions')}
                    >
                      View all →
                    </Button>
                  </div>
                }
                style={{ borderRadius: 24 }}
              >
                {userTransactions.length === 0 ? (
                  <div style={{ padding: 30, textAlign: 'center' }}>
                    <Empty description={<span style={{ color: '#bccabb' }}>No transactions recorded yet</span>} />
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={handleOpenModal}
                      style={{ marginTop: 12, borderRadius: 10, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 }}
                    >
                      Add First Transaction
                    </Button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {userTransactions.slice(0, 5).map((t) => {
                      const catId = typeof t.categoryId === 'object' ? t.categoryId?._id : t.categoryId;
                      const cat = categories.find((c) => String(c._id) === String(catId)) || (typeof t.categoryId === 'object' ? t.categoryId : null);
                      const isExpense = cat?.type === 'expense';
                      return (
                        <div
                          key={t._id}
                          style={{
                            padding: '12px 16px',
                            borderRadius: 16,
                            backgroundColor: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div
                              style={{
                                width: 38,
                                height: 38,
                                borderRadius: 12,
                                backgroundColor: isExpense ? 'rgba(255, 180, 171, 0.12)' : 'rgba(74, 222, 128, 0.12)',
                                color: isExpense ? '#ffb4ab' : '#4ade80',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 16,
                              }}
                            >
                              {isExpense ? <ShoppingOutlined /> : <DollarOutlined />}
                            </div>
                            <div>
                              <div style={{ color: '#ffffff', fontWeight: 700, fontSize: 14 }}>
                                {cat ? cat.cat_name : 'Transaction'}
                              </div>
                              <div style={{ color: '#bccabb', fontSize: 11 }}>
                                {new Date(t.createdAt || Date.now()).toLocaleDateString()}
                              </div>
                            </div>
                          </div>

                          <div style={{ fontSize: 16, fontWeight: 800, color: isExpense ? '#ffb4ab' : '#4ade80' }}>
                            {isExpense ? '-' : '+'}${t.amount?.toFixed(2)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </Col>

            {/* 9. Smart Insights & 11. My Wallet */}
            <Col xs={24} lg={10}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Smart Insights */}
                <Card
                  className="glass-panel"
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffffff', fontWeight: 800, fontSize: 16 }}>
                        <BulbOutlined style={{ color: '#4ade80' }} />
                        <span>Smart Insights</span>
                      </div>
                    </div>
                  }
                  style={{ borderRadius: 24 }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ padding: '10px 14px', borderRadius: 12, backgroundColor: 'rgba(74, 222, 128, 0.1)', border: '1px solid rgba(74, 222, 128, 0.25)', color: '#4ade80', fontSize: 13, fontWeight: 600 }}>
                      🟢 <strong>You saved 18% more this month</strong> compared to July.
                    </div>
                    <div style={{ padding: '10px 14px', borderRadius: 12, backgroundColor: 'rgba(255, 180, 127, 0.12)', border: '1px solid rgba(255, 180, 127, 0.3)', color: '#ffb47f', fontSize: 13, fontWeight: 600 }}>
                      🟡 <strong>Food spending is 23% higher</strong> than your monthly target limit.
                    </div>
                    <div style={{ padding: '10px 14px', borderRadius: 12, backgroundColor: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.25)', color: '#38bdf8', fontSize: 13, fontWeight: 600 }}>
                      🔵 <strong>You could save $120 more</strong> by reducing unused subscriptions.
                    </div>
                  </div>
                </Card>

                {/* 11. My Wallet Card */}
                <Card
                  className="hero-gradient"
                  style={{
                    borderRadius: 24,
                    padding: 4,
                    border: '1px solid #234532',
                    background: 'linear-gradient(135deg, #132A1C 0%, #06110C 100%)',
                  }}
                >
                  <div style={{ fontSize: 11, color: '#A7B8AD', fontWeight: 700, letterSpacing: '0.05em' }}>MY WALLET</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#ffffff', marginTop: 4 }}>
                    ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ fontSize: 12, color: '#4ade80', marginTop: 2 }}>Available balance</div>

                  <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#bccabb', borderTop: '1px solid #234532', paddingTop: 10 }}>
                    <span>+ ${totalIncome} income</span>
                    <span>- ${totalExpense} expenses</span>
                    <span style={{ color: '#4ade80', fontWeight: 700 }}>= ${totalSavings} saved</span>
                  </div>

                  <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#4ade80' }}>
                    <SafetyCertificateOutlined /> 🟢 Your account is secure
                  </div>
                </Card>
              </div>
            </Col>
          </Row>
        </>
      )}

      {/* Drawer for ✨ Ask Iskawarqab AI — Bottom on mobile, Right on desktop */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#4ade80' }}>
            <ThunderboltOutlined style={{ fontSize: 20 }} />
            <span style={{ fontWeight: 800, fontSize: 16 }}>⚡ Iskawarqab AI Coach</span>
          </div>
        }
        placement={isMobile ? 'bottom' : 'right'}
        onClose={() => setAiDrawerOpen(false)}
        open={aiDrawerOpen}
        height={isMobile ? '88vh' : undefined}
        width={isMobile ? undefined : 500}
        styles={{
          body: { backgroundColor: '#06110C', padding: '16px', overflowY: 'auto' },
          header: { backgroundColor: '#0e150f', borderColor: '#234532' },
          wrapper: { borderRadius: isMobile ? '20px 20px 0 0' : '0' },
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <QuickTextAIInput currentUser={currentUser} categories={userCategories} onTransactionAdded={fetchData} />
          <AIAdvisoryWidget totalIncome={totalIncome} totalExpense={totalExpense} totalSavings={totalSavings} netBalance={totalBalance} categories={userCategories} transactions={userTransactions} />
        </div>
      </Drawer>

      {/* Modal for Quick Add Transaction */}
      <Modal
        title={<span style={{ color: '#4ade80', fontSize: 18, fontWeight: 700 }}>Ku Dar Transaction Cusub</span>}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleCreateTransaction} style={{ marginTop: 16 }}>
          <Form.Item
            name="amount"
            label={<span style={{ color: '#dde5da' }}>Inta Lacag ah (Amount)</span>}
            rules={[{ required: true, message: 'Fadlan geli inta lacag ah' }]}
          >
            <InputNumber style={{ width: '100%', borderRadius: 10 }} placeholder="Geli inta lacag ah e.g. 150" size="large" prefix="$" min={0} />
          </Form.Item>

          <Form.Item
            name="categoryId"
            label={<span style={{ color: '#dde5da' }}>Qeybta (Category)</span>}
            rules={[{ required: true, message: 'Fadlan dooro category' }]}
          >
            <Select placeholder="Dooro category" size="large" style={{ borderRadius: 10 }}>
              {userCategories.map((c) => (
                <Option key={c._id} value={c._id}>
                  {c.cat_name} ({c.type})
                </Option>
              ))}
            </Select>
          </Form.Item>

          {isAdmin ? (
            <Form.Item
              name="userId"
              label={<span style={{ color: '#dde5da' }}>User-ka Iska leh (Admin Only)</span>}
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
              <input type="hidden" />
            </Form.Item>
          )}

          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <Button type="primary" htmlType="submit" loading={submitting} block size="large" style={{ borderRadius: 12, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 }}>
              Kaydi Transaction-ka
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal for Creating New Goal */}
      <Modal
        title={<span style={{ color: '#4ade80', fontSize: 18, fontWeight: 700 }}>Abuur Yool Cusub (Create Savings Goal)</span>}
        open={goalModalOpen}
        onCancel={() => setGoalModalOpen(false)}
        onOk={handleCreateGoal}
        okText="Create Goal"
        okButtonProps={{ style: { backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 } }}
      >
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ color: '#dde5da', fontWeight: 600, display: 'block', marginBottom: 6 }}>Goal Name:</label>
            <Input
              placeholder='e.g. "New Laptop" ama "Hajj Trip"'
              value={newGoalName}
              onChange={(e) => setNewGoalName(e.target.value)}
              size="large"
              style={{ borderRadius: 10 }}
            />
          </div>
          <div>
            <label style={{ color: '#dde5da', fontWeight: 600, display: 'block', marginBottom: 6 }}>Target Amount ($):</label>
            <InputNumber
              style={{ width: '100%', borderRadius: 10 }}
              value={newGoalTarget}
              onChange={(val) => setNewGoalTarget(val)}
              size="large"
              prefix="$"
              min={10}
            />
          </div>
        </div>
      </Modal>

      {/* Security & Receipt Modals */}
      <ProfileSecurityModal visible={securityModalOpen} onClose={() => setSecurityModalOpen(false)} currentUser={currentUser} />
      <ReceiptScannerModal visible={receiptModalOpen} onClose={() => setReceiptModalOpen(false)} currentUser={currentUser} categories={userCategories} onTransactionAdded={fetchData} />
    </div>
  );
};

export default Dashboard;
