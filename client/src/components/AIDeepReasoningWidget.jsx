import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Spin, Tag, Select, message } from 'antd';
import { BulbOutlined, ThunderboltOutlined, SendOutlined, CheckCircleOutlined, RobotOutlined, RocketOutlined, SettingOutlined } from '@ant-design/icons';
import { aiService } from '../services/api';

const { Option } = Select;

const OPENROUTER_MODELS = [
  { value: 'z-ai/glm-5.2', label: 'Z.AI GLM 5.2' },
  { value: 'nvidia/nemotron-3-ultra-550b-a55b:free', label: 'Nvidia Nemotron Ultra 550B (free)' },
  { value: 'liquid/lfm-2.5-2.6b:free', label: 'LiquidAI LFM 2.5 (free)' },
  { value: 'meta-llama/llama-3.2-3b-instruct', label: 'Meta Llama 3.2 3B' },
  { value: 'nvidia/nemotron-3.5-lightning:free', label: 'Nvidia Nemotron 3.5 Lightning (free)' },
  { value: 'stealth/ox-alpha', label: 'Stealth Ox Alpha' },
  { value: 'google/gemini-2.5-flash', label: 'Google Gemini 2.5 Flash' },
  { value: 'openai/gpt-4o-mini', label: 'OpenAI GPT-4o Mini' },
];

const AIDeepReasoningWidget = ({ currentUser, spendingContext = {} }) => {
  const [promptInput, setPromptInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [reasoningData, setReasoningData] = useState(null);
  const [modelUsed, setModelUsed] = useState('');

  // Read admin configured model or fallback
  const [selectedModel, setSelectedModel] = useState(() => {
    try {
      const settings = JSON.parse(localStorage.getItem('iskawarqab_admin_settings') || '{}');
      return settings.modelAgent4 || 'liquid/lfm-2.5-2.6b:free';
    } catch {
      return 'liquid/lfm-2.5-2.6b:free';
    }
  });

  const quickPrompts = [
    'Sideen $500 ugu badbaadin karaa bishan?',
    'Qorshee sidaan deymaha uga bixi lahaa',
    'Sidaan miisaaniyadayda 50/30/20 ugu qaybin lahaa?',
  ];

  const handleRunReasoning = async (textToRun = null) => {
    const text = textToRun || promptInput;
    if (!text.trim()) {
      message.warning('Fadlan geli su\'aal ama qorshe maaliyadeed');
      return;
    }

    setLoading(true);
    setReasoningData(null);
    try {
      // Pass prompt, financialContext, and selectedModel dynamically!
      const res = await aiService.deepReasoning(text, selectedModel);
      if (res.success && res.data) {
        setReasoningData(res.data);
        setModelUsed(res.modelUsed || selectedModel);
        message.success('AI Deep Reasoning wuxuu diyaariyay qorshaha maaliyadeed!');
      } else {
        message.error('Cillad ayaa ka dhacday falanqaynta');
      }
    } catch (err) {
      console.error('Deep reasoning error:', err);
      message.error(err.message || 'Cillad ayaa dhacday markii la falanqeynayay');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      style={{
        borderRadius: 24,
        background: 'linear-gradient(135deg, rgba(14,21,15,0.95) 0%, rgba(19,42,28,0.7) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.3)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.37)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: 'rgba(56, 189, 248, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#38bdf8',
              fontSize: 20,
              flexShrink: 0,
            }}
          >
            <BulbOutlined />
          </div>
          <div style={{ minWidth: 0 }}>
            <h3 style={{ color: '#ffffff', fontSize: 16, fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
              AI Deep Strategy & Financial Reasoning
            </h3>
            <span style={{ color: '#bccabb', fontSize: 12 }}>
              Falanqayn talaabo-tallaabo ah oo ku saabsan yoolalkaaga iyo miisaaniyadda
            </span>
          </div>
        </div>

        {/* Model Selector: Admin can switch model; Standard user gets read-only active model badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {currentUser?.role === 'admin' ? (
            <Select
              value={selectedModel}
              onChange={setSelectedModel}
              style={{ width: 170 }}
              size="small"
              dropdownStyle={{ backgroundColor: '#06110c', borderColor: '#234532' }}
            >
              {OPENROUTER_MODELS.map(m => (
                <Option key={m.value} value={m.value}>{m.label}</Option>
              ))}
            </Select>
          ) : (
            <Tag color="processing" icon={<RocketOutlined />} style={{ fontWeight: 700, borderRadius: 8 }}>
              Agent 4 — Deep Reasoning
            </Tag>
          )}
        </div>
      </div>


      {/* Quick Prompt Chips */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => { setPromptInput(qp); handleRunReasoning(qp); }}
            style={{
              padding: '5px 12px',
              borderRadius: 20,
              backgroundColor: 'rgba(56, 189, 248, 0.08)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              color: '#38bdf8',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            💡 {qp}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => { e.preventDefault(); handleRunReasoning(); }}
        style={{ display: 'flex', gap: 10 }}
      >
        <Input
          placeholder="Weydii su'aal ama qorshe maaliyadeed oo xeeldheer..."
          value={promptInput}
          onChange={(e) => setPromptInput(e.target.value)}
          size="large"
          disabled={loading}
          style={{
            borderRadius: 14,
            backgroundColor: '#06110c',
            borderColor: '#234532',
            color: '#dde5da',
            fontSize: 14,
            flex: 1,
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
            backgroundColor: '#38bdf8',
            color: '#06110c',
            fontWeight: 800,
            padding: '0 20px',
          }}
        >
          {loading ? '' : 'Reason'}
        </Button>
      </form>

      {/* AI Reasoning Response Display */}
      {loading ? (
        <div style={{ padding: '32px 0', textAlign: 'center' }}>
          <Spin size="large" />
          <div style={{ marginTop: 12, color: '#bccabb', fontSize: 13 }}>
            🤖 AI Agent 4 wuxuu talaabo-tallaabo u falanqeynayaa su'aashaada ({selectedModel})...
          </div>
        </div>
      ) : reasoningData ? (
        <div style={{ marginTop: 16, padding: 16, borderRadius: 16, backgroundColor: 'rgba(6, 17, 12, 0.9)', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
          {reasoningData.reasoningSteps && reasoningData.reasoningSteps.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ color: '#38bdf8', fontWeight: 800, fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ThunderboltOutlined /> Tallaabooyinka Falanqaynta (Step-by-Step Logic):
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {reasoningData.reasoningSteps.map((step, idx) => (
                  <div key={idx} style={{ padding: '8px 12px', borderRadius: 10, backgroundColor: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.15)', color: '#dde5da', fontSize: 13 }}>
                    <span style={{ color: '#38bdf8', fontWeight: 800, marginRight: 8 }}>{idx + 1}.</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reasoningData.recommendation && (
            <div style={{ paddingTop: 12, borderTop: '1px solid #234532' }}>
              <div style={{ color: '#4ade80', fontWeight: 800, fontSize: 14, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircleOutlined /> Dhammaadka Talo-bixinta (Strategy Recommendation):
              </div>
              <p style={{ color: '#ffffff', fontSize: 14, lineHeight: 1.6, margin: 0, fontWeight: 500 }}>
                {reasoningData.recommendation}
              </p>
            </div>
          )}

          <div style={{ marginTop: 10, textAlign: 'right', fontSize: 11, color: '#38bdf8', fontWeight: 600 }}>
            ⚡ Model Used: {modelUsed}
          </div>
        </div>
      ) : null}
    </Card>
  );
};

export default AIDeepReasoningWidget;
