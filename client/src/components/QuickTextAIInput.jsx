import React, { useState } from 'react';
import { Card, Input, Button, Tag, Spin, message } from 'antd';
import { ThunderboltOutlined, SendOutlined, CheckCircleFilled, RocketOutlined } from '@ant-design/icons';
import { aiService, transactionService, categoryService } from '../services/api';

const QuickTextAIInput = ({ currentUser, categories = [], onTransactionAdded }) => {
  const [textInput, setTextInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [parsedResult, setParsedResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleParseText = async (e) => {
    e?.preventDefault();
    if (!textInput.trim()) {
      message.warning('Fadlan soo geli fariinta maaliyadda ah (e.g. "15$ qado")');
      return;
    }

    setLoading(true);
    setParsedResult(null);
    try {
      const res = await aiService.parseQuickText(textInput.trim());
      if (res.success && res.data) {
        setParsedResult(res.data);
        message.success('Fariintii si guul leh ayaa loo falanqeeyay (LFM 2.5 Instruct / Llama 3.2)!');
      } else {
        message.error(res.message || 'Cillad ayaa ka dhacday habaynta fariinta');
      }
    } catch (err) {
      console.error('Quick text parse error:', err);
      message.error(err.response?.data?.message || 'Cillad ayaa dhacday markii la habaynayay fariinta');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTransaction = async () => {
    if (!parsedResult) return;
    setSaving(true);
    try {
      const normalizedCat = (parsedResult.category || '').toLowerCase();
      let matchedCategory = categories.find(
        (c) => c.cat_name.toLowerCase().includes(normalizedCat) || normalizedCat.includes(c.cat_name.toLowerCase())
      );

      if (!matchedCategory) {
        matchedCategory = categories.find((c) => c.type === (parsedResult.type || 'expense')) || categories[0];
      }

      if (!matchedCategory) {
        const newCatRes = await categoryService.create({
          cat_name: parsedResult.category || parsedResult.title || 'daily usage',
          amount: parsedResult.amount || 0,
          type: parsedResult.type || 'expense',
          userId: currentUser?._id,
        });
        matchedCategory = newCatRes.data || newCatRes;
      }

      const payload = {
        amount: parsedResult.amount || 0,
        categoryId: matchedCategory._id || matchedCategory,
        userId: currentUser?._id,
      };

      await transactionService.create(payload);
      message.success(`Transaction "${parsedResult.title || 'Transaction'} ($${parsedResult.amount})" si toos ah ayaa loo kaydiyay!`);
      setParsedResult(null);
      setTextInput('');
      if (onTransactionAdded) onTransactionAdded();
    } catch (err) {
      console.error('Error saving parsed transaction:', err);
      message.error('Cillad ayaa ka dhacday kaydinta transaction-ka');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      className="glass-panel"
      style={{
        borderRadius: 24,
        background: 'linear-gradient(135deg, rgba(19, 42, 28, 0.7) 0%, rgba(6, 17, 12, 0.9) 100%)',
        border: '1px solid rgba(74, 222, 128, 0.3)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.37)',
      }}
    >
      {/* Card Header — flex-col to prevent model tag overflow */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: 'rgba(74, 222, 128, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4ade80',
                fontSize: 18,
                flexShrink: 0,
              }}
            >
              <ThunderboltOutlined />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3 style={{ color: '#ffffff', fontSize: 15, fontWeight: 800, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ThunderboltOutlined style={{ color: '#4ade80' }} /> Geli Macaamiisha Degdeg ah
              </h3>
              <span style={{ color: '#bccabb', fontSize: 11, display: 'block', marginTop: 2 }}>
                Ku qor si fudud: "15$ qado" ama "300$ mushaharka"
              </span>
            </div>

          </div>

          {/* Model Badge — compact, won't overflow */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 8px',
              borderRadius: 8,
              backgroundColor: 'rgba(74, 222, 128, 0.1)',
              border: '1px solid rgba(74, 222, 128, 0.2)',
              flexShrink: 0,
              maxWidth: 120,
            }}
          >
            <RocketOutlined style={{ color: '#4ade80', fontSize: 11, flexShrink: 0 }} />
            <span
              style={{
                color: '#4ade80',
                fontWeight: 700,
                fontSize: 10,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              LFM 2.5
            </span>
          </div>
        </div>
      </div>

      {/* Input Bar */}
      <form onSubmit={handleParseText} style={{ display: 'flex', gap: 8 }}>
        <Input
          placeholder='"15$ qado" ama "300$ mushaharka"...'
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          size="large"
          disabled={loading}
          style={{
            borderRadius: 14,
            backgroundColor: '#06110c',
            borderColor: '#234532',
            color: '#dde5da',
            fontSize: 14,
            flex: 1,
            minWidth: 0,
          }}
        />
        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          icon={<SendOutlined />}
          size="large"
          style={{
            borderRadius: 14,
            backgroundColor: '#4ade80',
            color: '#06110c',
            fontWeight: 800,
            flexShrink: 0,
          }}
        >
          {loading ? '' : 'Parse'}
        </Button>
      </form>

      {/* AI Parsed Result Preview */}
      {parsedResult && (
        <div
          style={{
            marginTop: 16,
            padding: 16,
            borderRadius: 16,
            backgroundColor: 'rgba(74, 222, 128, 0.08)',
            border: '1px solid rgba(74, 222, 128, 0.3)',
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircleFilled style={{ color: '#4ade80', fontSize: 18 }} />
              <span style={{ color: '#ffffff', fontWeight: 800, fontSize: 16 }}>
                {parsedResult.title || 'Transaction'}
              </span>
              <Tag color={parsedResult.type === 'income' ? 'success' : 'error'} style={{ fontWeight: 700 }}>
                {(parsedResult.type || 'expense').toUpperCase()}
              </Tag>
              <Tag color="processing" style={{ fontWeight: 700 }}>
                {parsedResult.category || 'daily usage'}
              </Tag>
            </div>
            <div style={{ marginTop: 6, color: '#bccabb', fontSize: 13, display: 'flex', gap: 16 }}>
              <span>
                Amount: <strong style={{ color: '#4ade80' }}>${parsedResult.amount}</strong>
              </span>
              <span>
                Date: <strong>{parsedResult.date}</strong>
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              size="middle"
              onClick={() => setParsedResult(null)}
              style={{ borderRadius: 10, borderColor: '#234532', color: '#bccabb' }}
            >
              Kansal
            </Button>
            <Button
              type="primary"
              loading={saving}
              onClick={handleSaveTransaction}
              style={{
                borderRadius: 10,
                backgroundColor: '#4ade80',
                color: '#06110c',
                fontWeight: 800,
              }}
            >
              Save Transaction ✓
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

export default QuickTextAIInput;
