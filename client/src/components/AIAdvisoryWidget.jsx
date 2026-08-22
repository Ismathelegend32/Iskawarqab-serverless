import React, { useState, useEffect } from 'react';
import { Button, Spin } from 'antd';
import {
  RobotOutlined, WarningOutlined, CheckCircleOutlined, SyncOutlined,
  ThunderboltOutlined, BulbOutlined, BarChartOutlined, RocketOutlined,
} from '@ant-design/icons';
import { aiService } from '../services/api';

const AIAdvisoryWidget = ({ totalIncome = 0, totalExpense = 0, totalSavings = 0, netBalance = 0, categories = [], transactions = [] }) => {
  const [loading, setLoading] = useState(false);
  const [advisory, setAdvisory] = useState(null);
  const [modelLabel, setModelLabel] = useState('');

  const fetchAdvisory = async () => {
    setLoading(true);
    try {
      const safeTx = Array.isArray(transactions) ? transactions : [];
      const safeCat = Array.isArray(categories) ? categories : [];

      const spendingData = {
        totalIncome,
        totalExpense,
        totalSavings,
        netBalance,
        recentTransactionsCount: safeTx.length,
        categoriesBreakdown: safeCat.map((c) => ({
          name: c.cat_name,
          amount: c.amount,
          type: c.type,
        })),
      };

      const res = await aiService.getFinancialAdvisory(spendingData);

      if (res.success && res.data) {
        setAdvisory(res.data);
        setModelLabel(res.modelUsed || '');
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* ── Card Header ── */}
      <div
        style={{
          padding: '16px 18px',
          borderRadius: '20px 20px 0 0',
          background: 'linear-gradient(135deg, rgba(19, 42, 28, 0.95) 0%, rgba(14, 21, 15, 0.95) 100%)',
          border: '1px solid rgba(74, 222, 128, 0.3)',
          borderBottom: 'none',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <RobotOutlined style={{ color: '#4ade80', fontSize: 22, flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 15, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Taliye Maaliyadeed AI
            </div>
            <div style={{ fontSize: 11, color: '#4ade80', fontWeight: 600 }}>
              Iskawarqab AI Coach
            </div>
          </div>
        </div>
        <button
          onClick={fetchAdvisory}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '6px 12px',
            borderRadius: 10,
            border: '1px solid rgba(74, 222, 128, 0.3)',
            backgroundColor: 'rgba(74, 222, 128, 0.1)',
            color: '#4ade80',
            fontWeight: 700,
            fontSize: 12,
            cursor: loading ? 'not-allowed' : 'pointer',
            flexShrink: 0,
          }}
        >
          <SyncOutlined spin={loading} style={{ fontSize: 13 }} />
          <span>{loading ? 'Sugayso...' : 'Cusboonee'}</span>
        </button>
      </div>

      {/* ── Card Body ── */}
      <div
        style={{
          padding: '16px 18px',
          borderRadius: '0 0 20px 20px',
          background: 'linear-gradient(135deg, rgba(14, 21, 15, 0.92) 0%, rgba(19, 42, 28, 0.7) 100%)',
          border: '1px solid rgba(74, 222, 128, 0.3)',
          borderTop: 'none',
        }}
      >
        {loading ? (
          <div style={{ padding: '32px 0', textAlign: 'center' }}>
            <Spin size="large" />
            <div style={{ marginTop: 12, color: '#bccabb', fontSize: 13, lineHeight: 1.6 }}>
              Iskawarqab AI waxay falanqeynaysaa<br />dakhligaaga iyo kharashkaaga...
            </div>
          </div>
        ) : advisory ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Summary */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 16,
                backgroundColor: 'rgba(74, 222, 128, 0.1)',
                border: '1px solid rgba(74, 222, 128, 0.25)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <BarChartOutlined style={{ color: '#4ade80', fontSize: 15, flexShrink: 0 }} />
                <span style={{ color: '#4ade80', fontWeight: 800, fontSize: 13 }}>
                  Xaaladda Guud ee Maaliyadaada
                </span>
              </div>
              <p style={{ color: '#dde5da', fontSize: 14, lineHeight: 1.7, margin: 0, fontWeight: 500 }}>
                {advisory.summary}
              </p>
            </div>

            {/* Alerts */}
            {advisory.alerts && advisory.alerts.length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <WarningOutlined style={{ color: '#ffb47f', fontSize: 14 }} />
                  <span style={{ color: '#ffb47f', fontWeight: 800, fontSize: 13 }}>
                    Digniin & Xusuus-Qoryo
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {advisory.alerts.map((alertText, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 12,
                        backgroundColor: 'rgba(255, 180, 127, 0.1)',
                        border: '1px solid rgba(255, 180, 127, 0.25)',
                        color: '#ffd4a8',
                        fontSize: 13,
                        fontWeight: 500,
                        lineHeight: 1.6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <ThunderboltOutlined style={{ color: '#ffb47f' }} />
                      <span>{alertText}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actionable Steps */}
            {advisory.actionableSteps && advisory.actionableSteps.length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <BulbOutlined style={{ color: '#38bdf8', fontSize: 14 }} />
                  <span style={{ color: '#38bdf8', fontWeight: 800, fontSize: 13 }}>
                    Talooyin Dhaqan Geli Kara
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {advisory.actionableSteps.map((stepText, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 12,
                        backgroundColor: 'rgba(56, 189, 248, 0.08)',
                        border: '1px solid rgba(56, 189, 248, 0.2)',
                        color: '#dde5da',
                        fontSize: 13,
                        fontWeight: 500,
                        lineHeight: 1.6,
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          color: '#38bdf8',
                          fontWeight: 800,
                          fontSize: 14,
                          flexShrink: 0,
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          backgroundColor: 'rgba(56, 189, 248, 0.15)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginTop: 1,
                        }}
                      >
                        {index + 1}
                      </span>
                      <span>{stepText}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer */}
            <div
              style={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                paddingTop: 8,
                borderTop: '1px solid #1a2c20',
                flexWrap: 'wrap',
                gap: 6,
              }}
            >
              <span style={{ fontSize: 11, color: '#869486' }}>
                Powered by Iskawarqab AI
              </span>
              {advisory.tone && (
                <span
                  style={{
                    fontSize: 11,
                    color: '#4ade80',
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(74, 222, 128, 0.1)',
                    border: '1px solid rgba(74, 222, 128, 0.2)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <CheckCircleOutlined /> Muujinta: {advisory.tone === 'encouraging' ? 'Dhiirigelin' : advisory.tone}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div style={{ padding: '24px 0', textAlign: 'center' }}>
            <RobotOutlined style={{ fontSize: 36, color: '#4ade80', marginBottom: 12 }} />
            <p style={{ color: '#bccabb', fontSize: 14, lineHeight: 1.6, margin: '0 0 16px' }}>
              Hel falanqayn maaliyadeed oo casri ah<br />oo Af-Soomaali kuugu hadlaysa!
            </p>
            <button
              onClick={fetchAdvisory}
              style={{
                padding: '10px 24px',
                borderRadius: 12,
                border: 'none',
                backgroundColor: '#4ade80',
                color: '#06110c',
                fontWeight: 800,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              <RocketOutlined style={{ marginRight: 6 }} /> Bilow Falanqaynta
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAdvisoryWidget;
