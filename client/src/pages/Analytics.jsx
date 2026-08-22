import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Spin, Tag, Statistic, Segmented, Avatar } from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  PieChartOutlined,
  BarChartOutlined,
  WalletOutlined,
  DollarOutlined,
  CheckCircleFilled,
  SafetyCertificateOutlined,
  RiseOutlined,
} from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { categoryService, transactionService } from '../services/api';
import AIAdvisoryWidget from '../components/AIAdvisoryWidget';
import AIDeepReasoningWidget from '../components/AIDeepReasoningWidget';


const COLORS = ['#4ade80', '#ffb4ab', '#ffb47f', '#38bdf8', '#a855f7', '#f43f5e', '#eab308'];

const Analytics = ({ currentUser }) => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [viewScope, setViewScope] = useState('mine');

  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [catData, transData] = await Promise.all([
          categoryService.getAll(),
          transactionService.getAll(),
        ]);
        setCategories(Array.isArray(catData) ? catData : (catData?.data || catData?.categories || []));
        setTransactions(Array.isArray(transData) ? transData : (transData?.data || transData?.transactions || []));
      } catch (err) {
        console.error('Error loading analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter categories by scope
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


  // Category breakdown for Pie chart
  const categoryData = userCategories.map((c, idx) => ({
    name: c.cat_name,
    value: c.amount || 0,
    type: c.type,
    color: COLORS[idx % COLORS.length],
  }));

  const totalIncome = userCategories
    .filter((c) => c.type === 'income')
    .reduce((sum, c) => sum + (c.amount || 0), 0);

  const totalExpense = userCategories
    .filter((c) => c.type === 'expense')
    .reduce((sum, c) => sum + (c.amount || 0), 0);

  const totalSavings = userCategories
    .filter((c) => c.type === 'savings')
    .reduce((sum, c) => sum + (c.amount || 0), 0);

  // Correct Net Cash: Income - Expenses - Savings set aside
  const netLiquidCash = totalIncome - totalExpense - totalSavings;

  // Overview bar comparison
  const overviewBarData = [
    { name: 'Income', Amount: totalIncome, fill: '#4ade80' },
    { name: 'Expenses', Amount: totalExpense, fill: '#ffb4ab' },
    { name: 'Savings Set Aside', Amount: totalSavings, fill: '#ffb47f' },
    { name: 'Net Cash', Amount: netLiquidCash >= 0 ? netLiquidCash : 0, fill: '#38bdf8' },
  ];

  const sparklineData = [
    { day: 'Mon', val: totalIncome * 0.2 },
    { day: 'Tue', val: totalIncome * 0.4 },
    { day: 'Wed', val: totalIncome * 0.35 },
    { day: 'Thu', val: totalIncome * 0.7 },
    { day: 'Fri', val: totalIncome * 0.6 },
    { day: 'Sat', val: totalIncome * 0.9 },
    { day: 'Sun', val: totalIncome || 1000 },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="responsive-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChartOutlined style={{ color: '#4ade80', fontSize: 24 }} />
            <h1 className="responsive-header-title" style={{ fontSize: 28, fontWeight: 800, color: '#ffffff', margin: 0 }}>
              Financial Analytics & Advanced Reports
            </h1>
          </div>
          <p style={{ color: '#bccabb', fontSize: 14, marginTop: 4 }}>
            Real-time financial analysis comparing income, expenses, savings allocation, and liquid cash.
          </p>
        </div>

        {isAdmin && (
          <Segmented
            options={[
              { label: 'My Analytics', value: 'mine' },
              { label: 'System Overview', value: 'all' },
            ]}
            value={viewScope}
            onChange={setViewScope}
            style={{ backgroundColor: '#0e150f', padding: 4 }}
          />
        )}
      </div>

      {loading ? (
        <div style={{ padding: 80, textAlign: 'center' }}>
          <Spin size="large" />
        </div>
      ) : (
        <>
          {/* Top 4 Summary Cards (Inspired by Reference Image 2) */}
          <Row gutter={[16, 16]}>
            <Col xs={12} sm={6}>
              <div className="glass-panel hover-card" style={{ padding: 20, borderRadius: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#bccabb', fontWeight: 700 }}>SPENT THIS MONTH</span>
                  <Tag color="error" style={{ borderRadius: 10, padding: '0 6px' }}>-4.75%</Tag>
                </div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#ffb4ab', marginTop: 8 }}>
                  ${totalExpense.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </Col>

            <Col xs={12} sm={6}>
              <div className="glass-panel hover-card" style={{ padding: 20, borderRadius: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#bccabb', fontWeight: 700 }}>EARNINGS (INCOME)</span>
                  <Tag color="success" style={{ borderRadius: 10, padding: '0 6px' }}>+12.8%</Tag>
                </div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#4ade80', marginTop: 8 }}>
                  +${totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </Col>

            <Col xs={12} sm={6}>
              <div className="glass-panel hover-card" style={{ padding: 20, borderRadius: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#bccabb', fontWeight: 700 }}>SAVINGS ALLOCATION</span>
                  <Tag color="warning" style={{ borderRadius: 10, padding: '0 6px' }}>Goal</Tag>
                </div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#ffb47f', marginTop: 8 }}>
                  ${totalSavings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </Col>

            <Col xs={12} sm={6}>
              <div className="glass-panel hover-card" style={{ padding: 20, borderRadius: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#bccabb', fontWeight: 700 }}>NET LIQUID CASH</span>
                  <Tag color="processing" style={{ borderRadius: 10, padding: '0 6px' }}>On Track</Tag>
                </div>
                <div style={{ fontSize: 26, fontWeight: 800, color: netLiquidCash >= 0 ? '#38bdf8' : '#ff4d4f', marginTop: 8 }}>
                  ${netLiquidCash.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </Col>
          </Row>

          {/* Middle Main Row: Smooth Area Chart + Gauge Progress Card */}
          <Row gutter={[20, 20]}>
            {/* Smooth Area Balance Curve (Matching Screenshot 2 Balance Card) */}
            <Col xs={24} lg={15}>
              <Card
                className="glass-panel"
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#dde5da', fontWeight: 700 }}>
                      <RiseOutlined style={{ color: '#4ade80' }} />
                      <span>Balance Trend & Cash Flow Growth</span>
                    </div>
                    <Tag color="success" style={{ borderRadius: 12, padding: '2px 10px', fontWeight: 700 }}>
                      ● On Track
                    </Tag>
                  </div>
                }
                style={{ borderRadius: 24 }}
              >
                <div style={{ display: 'flex', gap: 32, marginBottom: 16 }}>
                  <div>
                    <span style={{ fontSize: 12, color: '#bccabb' }}>Current Balance</span>
                    <div style={{ fontSize: 28, fontWeight: 800, color: '#ffffff' }}>
                      ${netLiquidCash.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: 12, color: '#bccabb' }}>Monthly Growth</span>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#4ade80' }}>
                      +43.50%
                    </div>
                  </div>
                </div>

                <div style={{ width: '100%', height: 220 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sparklineData}>
                      <defs>
                        <linearGradient id="areaCurve" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4ade80" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" stroke="#bccabb" fontSize={11} />
                      <YAxis stroke="#bccabb" fontSize={11} hide />
                      <Tooltip contentStyle={{ backgroundColor: '#132A1C', borderColor: '#234532', borderRadius: 10, color: '#dde5da' }} />
                      <Area type="monotone" dataKey="val" stroke="#4ade80" strokeWidth={3} fillOpacity={1} fill="url(#areaCurve)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </Col>

            {/* Category Allocation Gauge & Breakdown (Matching Reference 2 Gauge Widget) */}
            <Col xs={24} lg={9}>
              <Card
                className="glass-panel"
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ade80', fontWeight: 700 }}>
                    <PieChartOutlined />
                    <span>Category Allocation Gauge</span>
                  </div>
                }
                style={{ borderRadius: 24, height: '100%' }}
              >
                {categoryData.length === 0 ? (
                  <div style={{ padding: 40, textAlign: 'center', color: '#bccabb' }}>
                    Weli ma jiraan categories kuu diwaan gashan
                  </div>
                ) : (
                  <div style={{ width: '100%', height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={95}
                          paddingAngle={6}
                          dataKey="value"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`pie-cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: '#132A1C', borderColor: '#234532', borderRadius: 10, color: '#dde5da' }}
                          formatter={(value, name, props) => [`$${value} (${props.payload.type})`, props.payload.name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          {/* Bottom Bar Comparison Row */}
          <Row gutter={[20, 20]}>
            <Col xs={24}>
              <Card
                className="glass-panel"
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ade80', fontWeight: 700 }}>
                    <BarChartOutlined />
                    <span>Financial Distribution Breakdown</span>
                  </div>
                }
                style={{ borderRadius: 24 }}
              >
                <div style={{ width: '100%', height: 240 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overviewBarData}>
                      <XAxis dataKey="name" stroke="#bccabb" fontSize={12} />
                      <YAxis stroke="#bccabb" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#132A1C', borderColor: '#234532', borderRadius: 10, color: '#dde5da' }}
                        formatter={(value) => [`$${value}`, 'Amount']}
                      />
                      <Bar dataKey="Amount" radius={[8, 8, 0, 0]}>
                        {overviewBarData.map((entry, index) => (
                          <Cell key={`bar-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </Col>
          </Row>

          {/* AI Financial Strategy Deep Reasoning (Agent 4) */}
          <AIDeepReasoningWidget
            currentUser={currentUser}
            spendingContext={{
              totalIncome,
              totalExpense,
              totalSavings,
              netBalance: netLiquidCash,
            }}
          />

          {/* AI Financial Coach Widget (Agent 3) */}
          <AIAdvisoryWidget
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            totalSavings={totalSavings}
            netBalance={netLiquidCash}
            categories={userCategories}
            transactions={userTransactions}
          />
        </>
      )}
    </div>
  );
};


export default Analytics;
