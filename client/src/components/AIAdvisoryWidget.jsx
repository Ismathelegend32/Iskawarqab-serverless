import React, { useState, useEffect } from 'react';
import { Card, Button, Tag, Spin } from 'antd';
import { RobotOutlined, WarningOutlined, CheckCircleOutlined, SyncOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { aiService } from '../services/api';

const AIAdvisoryWidget = ({ totalIncome = 0, totalExpense = 0, totalSavings = 0, netBalance = 0, categories = [], transactions = [] }) => {
  const [loading, setLoading] = useState(false);
  const [advisory, setAdvisory] = useState(null);

  const fetchAdvisory = async () => {
    setLoading(true);
    try {
      const spendingData = {
        totalIncome,
        totalExpense,
        totalSavings,
        netBalance,
        recentTransactionsCount: transactions.length,
        categoriesBreakdown: categories.map((c) => ({
          name: c.cat_name,
          amount: c.amount,
          type: c.type,
        })),
      };

      const res = await aiService.getFinancialAdvisory(spendingData);
      if (res.success && res.data) {
        setAdvisory(res.data);
      }
    } catch (err) {
      console.error('Error getting financial advisory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvisory();
  }, [totalIncome, totalExpense, totalSavings]);

  return (
    <Card
      className="glass-panel hover-card"
      style={{
        borderRadius: 24,
        background: 'linear-gradient(135deg, rgba(14, 21, 15, 0.95) 0%, rgba(19, 42, 28, 0.8) 100%)',
        border: '1px solid rgba(74, 222, 128, 0.3)',
      }}
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#ffffff' }}>
            <RobotOutlined style={{ color: '#4ade80', fontSize: 24 }} />
            <div>
              <span style={{ fontWeight: 800, fontSize: 17 }}>Iskawarqab AI Financial Coach</span>
              <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 500 }}>Empathetic spending & budget advisory agent</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Tag color="gold" style={{ borderRadius: 10, fontWeight: 700 }}>
              Z.ai GLM 5.2 / Nemotron Ultra
            </Tag>
            <Button
              type="text"
              icon={<SyncOutlined spin={loading} style={{ color: '#4ade80' }} />}
              onClick={fetchAdvisory}
              style={{ color: '#dde5da' }}
            />
          </div>
        </div>
      }
    >
      {loading ? (
        <div style={{ padding: 40, textAlign: 'center' }}>
          <Spin size="large" />
          <div style={{ marginTop: 12, color: '#bccabb', fontSize: 13 }}>
            Iskawarqab AI waa falanqeynayaa dakhligaaga iyo kharashkaaga...
          </div>
        </div>
      ) : advisory ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Summary */}
          <div
            style={{
              padding: 16,
              borderRadius: 16,
              backgroundColor: 'rgba(74, 222, 128, 0.1)',
              border: '1px solid rgba(74, 222, 128, 0.25)',
              color: '#dde5da',
              fontSize: 14,
              lineHeight: 1.6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <ThunderboltOutlined style={{ color: '#4ade80', fontSize: 16 }} />
              <strong style={{ color: '#ffffff' }}>Executive Health Overview:</strong>
            </div>
            {advisory.summary}
          </div>

          {/* Alerts */}
          {advisory.alerts && advisory.alerts.length > 0 && (
            <div>
              <div style={{ fontSize: 13, color: '#bccabb', fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <WarningOutlined style={{ color: '#ffb47f' }} /> Alerts & Key Highlights
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {advisory.alerts.map((alertText, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(255, 180, 127, 0.12)',
                      border: '1px solid rgba(255, 180, 127, 0.3)',
                      color: '#ffb47f',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    ⚡ {alertText}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actionable Steps */}
          {advisory.actionableSteps && advisory.actionableSteps.length > 0 && (
            <div>
              <div style={{ fontSize: 13, color: '#bccabb', fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircleOutlined style={{ color: '#4ade80' }} /> Actionable Recommendations
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {advisory.actionableSteps.map((stepText, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(56, 189, 248, 0.1)',
                      border: '1px solid rgba(56, 189, 248, 0.25)',
                      color: '#dde5da',
                      fontSize: 13,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                    }}
                  >
                    <span style={{ color: '#38bdf8', fontWeight: 800 }}>{index + 1}.</span>
                    <span>{stepText}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tone Badge */}
          {advisory.tone && (
            <div style={{ textAlign: 'right' }}>
              <Tag color="success" style={{ borderRadius: 8, fontWeight: 700 }}>
                Tone: {advisory.tone}
              </Tag>
            </div>
          )}
        </div>
      ) : (
        <div style={{ padding: 20, textAlign: 'center', color: '#bccabb' }}>
          Goo falanqaynta AI si aad u hesho talooyinka maaliyadeed!
          <div style={{ marginTop: 12 }}>
            <Button
              type="primary"
              onClick={fetchAdvisory}
              style={{ borderRadius: 10, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 700 }}
            >
              Falanqee Maaliyadayda
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

export default AIAdvisoryWidget;
