import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Card, Table, Tag, Avatar, Button, Input, Tabs, Badge, Modal, Form,
  Select, Statistic, Row, Col, message, Tooltip, Spin, Popconfirm,
  Drawer, InputNumber, Switch, Progress, Divider, Typography, Alert, Space,
} from 'antd';
import {
  UserOutlined, CrownOutlined, ThunderboltOutlined, SettingOutlined,
  TrophyOutlined, DeleteOutlined, EditOutlined, EyeOutlined,
  SearchOutlined, RobotOutlined, CheckCircleOutlined, TeamOutlined,
  DollarOutlined, PieChartOutlined, SyncOutlined, WifiOutlined,
  BarChartOutlined, SafetyCertificateOutlined, ApiOutlined,
  BgColorsOutlined, SaveOutlined, CloseOutlined, WarningOutlined,
  DownloadOutlined, NotificationOutlined, KeyOutlined, LockOutlined,
  BulbOutlined, LineChartOutlined, FireOutlined, ExperimentOutlined,
  HistoryOutlined, DashboardOutlined, ToolOutlined, SendOutlined,
  CodeOutlined, PlayCircleOutlined, ClearOutlined, RestOutlined,
  PrinterOutlined, FileTextOutlined, RocketOutlined, StarOutlined,
  CheckCircleFilled, ExclamationCircleOutlined, ClockCircleOutlined,
  FileProtectOutlined, AppstoreOutlined,
} from '@ant-design/icons';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip,
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid, Legend,
} from 'recharts';
import { userService, transactionService, categoryService, aiService } from '../services/api';

const { Text, Title } = Typography;
const { Option } = Select;

// ── OpenRouter AI Models List ─────────────────────────────────────
const OPENROUTER_MODELS = [
  { value: 'z-ai/glm-5.2', label: 'Z.AI GLM 5.2' },
  { value: 'nvidia/nemotron-3-ultra-550b-a55b:free', label: 'Nvidia Nemotron Ultra 550B (free)' },
  { value: 'nvidia/nemotron-3-super-120b-a12b:free', label: 'Nvidia Nemotron Super 120B (free)' },
  { value: 'liquid/lfm-2.5-2.6b:free', label: 'LiquidAI LFM 2.5 (free)' },
  { value: 'meta-llama/llama-3.2-3b-instruct', label: 'Meta Llama 3.2 3B' },
  { value: 'nvidia/nemotron-3.5-lightning:free', label: 'Nvidia Nemotron 3.5 Lightning (free)' },
  { value: 'google/gemma-4-26b-a4b-it:free', label: 'Google Gemma 4 26B (free)' },
  { value: 'google/gemma-4-31b-it:free', label: 'Google Gemma 4 31B (free)' },
  { value: 'stealth/ox-alpha', label: 'Stealth Ox Alpha' },
  { value: 'poolside/laguna-s-2.1:free', label: 'Poolside Laguna S 2.1 (free)' },
  { value: 'google/gemini-2.5-flash', label: 'Google Gemini 2.5 Flash (paid)' },
  { value: 'openai/gpt-4o-mini', label: 'OpenAI GPT-4o Mini (paid)' },
  { value: 'anthropic/claude-3-5-haiku', label: 'Anthropic Claude 3.5 Haiku (paid)' },
];

const ACCENT_COLORS = [
  { label: 'Emerald', value: '#4ade80' },
  { label: 'Cyan', value: '#22d3ee' },
  { label: 'Blue', value: '#60a5fa' },
  { label: 'Purple', value: '#a78bfa' },
  { label: 'Pink', value: '#f472b6' },
  { label: 'Orange', value: '#fb923c' },
  { label: 'Yellow', value: '#facc15' },
];

const PIE_COLORS = ['#4ade80', '#38bdf8', '#fb923c', '#a78bfa', '#f472b6', '#facc15', '#ef4444'];

// ── Settings Local Storage helper ──────────────────────────────────
const loadSettings = () => {
  try {
    return JSON.parse(localStorage.getItem('iskawarqab_admin_settings') || '{}');
  } catch {
    return {};
  }
};
const saveSettings = (s) => localStorage.setItem('iskawarqab_admin_settings', JSON.stringify(s));

// ── Log Audit Trail ────────────────────────────────────────────────
const addAuditLog = (action, details) => {
  const logs = JSON.parse(localStorage.getItem('iskawarqab_audit_logs') || '[]');
  const newLog = { id: Date.now(), timestamp: new Date().toLocaleTimeString(), action, details };
  localStorage.setItem('iskawarqab_audit_logs', JSON.stringify([newLog, ...logs.slice(0, 49)]));
};

// ── Stat Card Component ─────────────────────────────────────────────
const StatCard = ({ icon, title, value, subtitle, color = '#4ade80' }) => (
  <Card
    style={{
      borderRadius: 20,
      background: 'linear-gradient(135deg, rgba(19,42,28,0.8) 0%, rgba(6,17,12,0.95) 100%)',
      border: `1px solid ${color}30`,
      flex: 1,
      minWidth: 220,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 16,
          backgroundColor: `${color}20`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 24,
          color,
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ color: '#869486', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{title}</div>
        <div style={{ color: '#ffffff', fontSize: 24, fontWeight: 900, lineHeight: 1.1 }}>{value}</div>
        {subtitle && <div style={{ color: '#bccabb', fontSize: 11, marginTop: 2 }}>{subtitle}</div>}
      </div>
    </div>
  </Card>
);

// ── User Deep-Dive Panel ─────────────────────────────────────────
const UserDeepDive = ({ user, onClose, allCategories, onUserUpdated }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [resettingPassword, setResettingPassword] = useState(false);

  const fetchTx = useCallback(async () => {
    setLoading(true);
    try {
      const data = await transactionService.getByUserId(user._id);
      setTransactions(Array.isArray(data) ? data : []);
    } catch {
      message.error('Cillad: transactions lama keeni karin');
    } finally {
      setLoading(false);
    }
  }, [user._id]);

  useEffect(() => { fetchTx(); }, [fetchTx]);

  const handleDelete = async (id) => {
    try {
      await transactionService.delete(id);
      message.success('Transaction-ka waa la tirtiray');
      addAuditLog('DELETE_TRANSACTION', `Deleted transaction ${id} for user ${user.name}`);
      fetchTx();
    } catch {
      message.error('Cillad ayaa ka dhacday tirtiridda');
    }
  };

  const startEdit = (tx) => {
    setEditingId(tx._id);
    editForm.setFieldsValue({
      amount: tx.amount,
      categoryId: tx.categoryId?._id || tx.categoryId,
    });
  };

  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      const values = await editForm.validateFields();
      await transactionService.update(editingId, { ...values, userId: user._id });
      message.success('Transaction-ka waa la cusbooneysiiyay');
      addAuditLog('EDIT_TRANSACTION', `Updated transaction for ${user.name} to $${values.amount}`);
      setEditingId(null);
      fetchTx();
    } catch {
      message.error('Cillad ayaa dhacday');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRole = async () => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await userService.update(user._id, { role: newRole });
      message.success(`Role-ka ${user.name} waxaa loo beddelay ${newRole.toUpperCase()}`);
      addAuditLog('ROLE_CHANGE', `Changed ${user.name} role to ${newRole}`);
      if (onUserUpdated) onUserUpdated();
    } catch {
      message.error('Cillad ayaa ka dhacday beddelida role-ka');
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      message.warning('Password-ku waa inuu 6 xaraf ka badan yahay');
      return;
    }
    setResettingPassword(true);
    try {
      await userService.update(user._id, { password: newPassword });
      message.success(`Password-ka ${user.name} waa la cusbooneysiiyay!`);
      addAuditLog('RESET_PASSWORD', `Reset password for user ${user.name}`);
      setPasswordModalOpen(false);
      setNewPassword('');
    } catch {
      message.error('Cillad ayaa ka dhacday cusbooneysiinta password-ka');
    } finally {
      setResettingPassword(false);
    }
  };

  const totalInc = transactions.filter(t => t.categoryId?.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExp = transactions.filter(t => t.categoryId?.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const netBal = totalInc - totalExp;

  let healthLabel = 'Wanaagsan';
  let healthColor = '#4ade80';
  let healthIcon = <CheckCircleOutlined />;
  if (totalInc > 0 && totalExp > totalInc) {
    healthLabel = 'Khatar (Overspending)';
    healthColor = '#ff4d4f';
    healthIcon = <WarningOutlined />;
  } else if (totalInc > 0 && (totalExp / totalInc) > 0.75) {
    healthLabel = 'Kharash Sare (75%+)';
    healthColor = '#facc15';
    healthIcon = <ExclamationCircleOutlined />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* User Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 16, backgroundColor: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)' }}>
        <Avatar size={54} src={user.avatarUrl} icon={<UserOutlined />} style={{ border: '2px solid #4ade80', flexShrink: 0 }} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
          <div style={{ color: '#bccabb', fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
            <Tag color={user.role === 'admin' ? 'gold' : 'blue'} icon={user.role === 'admin' ? <CrownOutlined /> : <UserOutlined />}>
              {user.role === 'admin' ? 'Admin' : 'User'}
            </Tag>
            <Tag color={healthColor} icon={healthIcon}>{healthLabel}</Tag>
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ color: netBal >= 0 ? '#4ade80' : '#ff4d4f', fontWeight: 900, fontSize: 18 }}>${netBal.toFixed(2)}</div>
          <div style={{ color: '#bccabb', fontSize: 11 }}>Haraaga Neto</div>
        </div>
      </div>

      {/* Admin Power Action Bar */}
      <div style={{ padding: '12px 14px', borderRadius: 14, backgroundColor: 'rgba(14,21,15,0.9)', border: '1px solid #234532', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button
          size="small"
          icon={<CrownOutlined />}
          onClick={handleToggleRole}
          style={{ borderRadius: 8, borderColor: '#facc15', color: '#facc15', backgroundColor: 'rgba(250,204,21,0.08)', fontWeight: 700 }}
        >
          {user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
        </Button>
        <Button
          size="small"
          icon={<KeyOutlined />}
          onClick={() => setPasswordModalOpen(true)}
          style={{ borderRadius: 8, borderColor: '#38bdf8', color: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.08)', fontWeight: 700 }}
        >
          Reset Password
        </Button>
      </div>

      {/* Mini Stats */}
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1, padding: 12, borderRadius: 12, backgroundColor: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)', textAlign: 'center' }}>
          <div style={{ color: '#4ade80', fontWeight: 800, fontSize: 16 }}>${totalInc.toFixed(0)}</div>
          <div style={{ color: '#bccabb', fontSize: 11 }}>Dakhli</div>
        </div>
        <div style={{ flex: 1, padding: 12, borderRadius: 12, backgroundColor: 'rgba(255,77,79,0.08)', border: '1px solid rgba(255,77,79,0.2)', textAlign: 'center' }}>
          <div style={{ color: '#ff4d4f', fontWeight: 800, fontSize: 16 }}>${totalExp.toFixed(0)}</div>
          <div style={{ color: '#bccabb', fontSize: 11 }}>Kharash</div>
        </div>
        <div style={{ flex: 1, padding: 12, borderRadius: 12, backgroundColor: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.2)', textAlign: 'center' }}>
          <div style={{ color: '#38bdf8', fontWeight: 800, fontSize: 16 }}>{transactions.length}</div>
          <div style={{ color: '#bccabb', fontSize: 11 }}>TX</div>
        </div>
      </div>

      {/* Transactions List */}
      <div style={{ color: '#dde5da', fontWeight: 800, fontSize: 14, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
        <FileTextOutlined style={{ color: '#4ade80' }} /> Transactions-ka User-ka ({transactions.length})
      </div>
      <div style={{ maxHeight: 360, overflowY: 'auto' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 32 }}><Spin /></div>
        ) : transactions.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#869486', padding: 32 }}>Transaction ma jiro</div>
        ) : (
          transactions.map((tx) => (
            <div
              key={tx._id}
              style={{
                padding: '12px 14px',
                marginBottom: 8,
                borderRadius: 12,
                backgroundColor: 'rgba(14,21,15,0.8)',
                border: editingId === tx._id ? '1px solid #4ade80' : '1px solid #1a2c20',
              }}
            >
              {editingId === tx._id ? (
                <Form form={editForm} layout="inline" style={{ gap: 8 }}>
                  <Form.Item name="amount" rules={[{ required: true }]}>
                    <InputNumber prefix="$" min={0} style={{ width: 110, borderRadius: 8 }} />
                  </Form.Item>
                  <Form.Item name="categoryId">
                    <Select style={{ width: 130 }} placeholder="Category">
                      {allCategories.map(c => (
                        <Option key={c._id} value={c._id}>{c.cat_name}</Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Button size="small" type="primary" loading={saving} onClick={handleSaveEdit} style={{ backgroundColor: '#4ade80', color: '#06110c', borderRadius: 8 }}>
                    <SaveOutlined />
                  </Button>
                  <Button size="small" onClick={() => setEditingId(null)} style={{ borderRadius: 8 }}>
                    <CloseOutlined />
                  </Button>
                </Form>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ color: '#dde5da', fontWeight: 700, fontSize: 13 }}>
                      {tx.categoryId?.cat_name || 'Transaction'}
                    </div>
                    <div style={{ color: '#869486', fontSize: 11 }}>
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <Tag color={tx.categoryId?.type === 'income' ? 'success' : 'error'} style={{ fontWeight: 700, margin: 0 }}>
                      {tx.categoryId?.type === 'income' ? '+' : '-'}${tx.amount}
                    </Tag>
                    <Button size="small" icon={<EditOutlined />} onClick={() => startEdit(tx)} style={{ borderRadius: 8, borderColor: '#234532' }} />
                    <Popconfirm title="Transaction tirtir?" onConfirm={() => handleDelete(tx._id)} okText="Haa" cancelText="Maya">
                      <Button size="small" danger icon={<DeleteOutlined />} style={{ borderRadius: 8 }} />
                    </Popconfirm>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Password Reset Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ade80' }}>
            <KeyOutlined />
            <span style={{ fontWeight: 800 }}>Beddel Password-ka {user.name}</span>
          </div>
        }
        open={passwordModalOpen}
        onCancel={() => setPasswordModalOpen(false)}
        onOk={handleResetPassword}
        confirmLoading={resettingPassword}
        okText="Beddel Password"
        okButtonProps={{ style: { backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 } }}
      >
        <div style={{ padding: '12px 0' }}>
          <label style={{ color: '#dde5da', fontWeight: 600, display: 'block', marginBottom: 6 }}>Password Cusub:</label>
          <Input.Password
            placeholder="Geli password cusub (min 6 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            size="large"
            style={{ borderRadius: 10 }}
          />
        </div>
      </Modal>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════
// MAIN ADMIN PANEL COMPONENT
// ══════════════════════════════════════════════════════════════════
const AdminPanel = ({ currentUser }) => {
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [deepDiveOpen, setDeepDiveOpen] = useState(false);
  const [allCategories, setAllCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('leaderboard');

  // AI Audit State
  const [aiAuditLoading, setAiAuditLoading] = useState(false);
  const [aiAuditReport, setAiAuditReport] = useState(null);

  // AI Playground State
  const [playgroundAgent, setPlaygroundAgent] = useState('agent2');
  const [playgroundPrompt, setPlaygroundPrompt] = useState('15$ qado maanta');
  const [playgroundModel, setPlaygroundModel] = useState('liquid/lfm-2.5-2.6b:free');
  const [playgroundLoading, setPlaygroundLoading] = useState(false);
  const [playgroundResult, setPlaygroundResult] = useState(null);
  const [playgroundTimeMs, setPlaygroundTimeMs] = useState(null);
  const [playgroundViewMode, setPlaygroundViewMode] = useState('preview'); // 'preview' | 'json'

  // Printable Document Modal State
  const [printModalOpen, setPrintModalOpen] = useState(false);

  // System Controls State
  const [maintenanceMode, setMaintenanceMode] = useState(() => localStorage.getItem('iskawarqab_maintenance') === 'true');
  const [auditLogs, setAuditLogs] = useState(() => JSON.parse(localStorage.getItem('iskawarqab_audit_logs') || '[]'));

  // Announcement Banner state
  const [announcement, setAnnouncement] = useState(() => localStorage.getItem('iskawarqab_announcement') || '');
  const [announcementInput, setAnnouncementInput] = useState(() => localStorage.getItem('iskawarqab_announcement') || '');

  // ─── AI Model Settings ──────────────────────────────────────────
  const [settings, setSettings] = useState(() => ({
    modelAgent2: 'liquid/lfm-2.5-2.6b:free',
    modelAgent3: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    modelAgent4: 'liquid/lfm-2.5-2.6b:free',
    accentColor: '#4ade80',
    ...loadSettings(),
  }));
  const [settingsSaved, setSettingsSaved] = useState(false);

  const updateSetting = (key, val) => setSettings(prev => ({ ...prev, [key]: val }));

  const handleSaveSettings = () => {
    saveSettings(settings);
    setSettingsSaved(true);
    message.success('Dejimadaha waa la kaydiyay!');
    addAuditLog('SETTINGS_UPDATE', 'Saved AI Model and Accent Color settings');
    setTimeout(() => setSettingsSaved(false), 2000);
    document.documentElement.style.setProperty('--accent-color', settings.accentColor);
  };

  const handleSaveAnnouncement = () => {
    localStorage.setItem('iskawarqab_announcement', announcementInput);
    setAnnouncement(announcementInput);
    addAuditLog('PUBLISH_ANNOUNCEMENT', `Banner: "${announcementInput}"`);
    message.success('Farriinta ogaysiiska guud waa la baahiyay!');
  };

  const handleClearAnnouncement = () => {
    localStorage.removeItem('iskawarqab_announcement');
    setAnnouncement('');
    setAnnouncementInput('');
    addAuditLog('CLEAR_ANNOUNCEMENT', 'Cleared global banner');
    message.info('Ogaysiiskii waa la tirtiray');
  };

  const handleToggleMaintenance = (checked) => {
    setMaintenanceMode(checked);
    localStorage.setItem('iskawarqab_maintenance', String(checked));
    addAuditLog('MAINTENANCE_TOGGLE', `Maintenance mode set to ${checked}`);
    if (checked) {
      message.warning('System Maintenance Mode waa la daaray!');
    } else {
      message.success('System-ku si buuxda ayuu u furan yahay!');
    }
  };

  // AI Live Simulator Tester
  const handleRunPlayground = async () => {
    setPlaygroundLoading(true);
    setPlaygroundResult(null);
    const start = Date.now();
    try {
      let res = null;
      if (playgroundAgent === 'agent2') {
        res = await aiService.parseQuickText(playgroundPrompt, playgroundModel);
      } else if (playgroundAgent === 'agent3') {
        res = await aiService.getFinancialAdvisory({ totalIncome: 1200, totalExpense: 800, totalSavings: 300, netBalance: 700 }, playgroundModel);
      } else {
        res = await aiService.deepReasoning(playgroundPrompt, playgroundModel);
      }
      setPlaygroundTimeMs(Date.now() - start);
      setPlaygroundResult(res);
      addAuditLog('AI_SIMULATOR', `Ran simulator for ${playgroundAgent} using ${playgroundModel}`);
      message.success('AI Live Simulation waa guuleysatay!');
    } catch (err) {
      console.error('Playground Error:', err);
      message.error(err.message || 'Cillad ayaa ka dhacday AI Live Simulator-ka');
    } finally {
      setPlaygroundLoading(false);
    }
  };

  // Print Browser Trigger
  const handlePrintDocument = () => {
    window.print();
  };

  // Run AI System Audit using Agent 4
  const handleRunAiSystemAudit = async () => {
    setAiAuditLoading(true);
    setAiAuditReport(null);
    try {
      const prompt = `Falanqee xaaladda guud ee nidaamka maaliyadeed Iskawarqab (Super Admin System Audit):
- Wadarta isticmaalayaasha: ${stats?.totalUsers || 0}
- Wadarta transactions: ${stats?.totalTransactions || 0}
- Wadarta Dakhliga: $${stats?.totalIncome || 0}
- Wadarta Kharashka: $${stats?.totalExpense || 0}
- Wadarta Haraaga: $${stats?.totalBalance || 0}

Khataraha iyo talooyinka maamul ahaan:
Soo celi Af-Soomaali nadiif ah oo leh:
1. Qiimayn guud ee badbaadada nidaamka
2. Digniinaha ugu waaweyn
3. Talooyinka Super Admin-ku fulin karo`;

      const res = await aiService.deepReasoning(prompt, settings.modelAgent4);
      if (res.success && res.data) {
        setAiAuditReport(res.data);
        addAuditLog('SYSTEM_AI_AUDIT', 'Generated system AI audit report');
        message.success('AI Audit Report waa la soo saaray!');
      } else {
        message.error('Cillad ayaa ka dhacday AI Audit-ka');
      }
    } catch (err) {
      console.error('AI Audit Error:', err);
      message.error('Cillad ayaa dhacday markii la samaynayay AI Audit Report');
    } finally {
      setAiAuditLoading(false);
    }
  };

  // ─── Fetch data ─────────────────────────────────────────────────
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await transactionService.getStats();
      let loadedUsers = [];
      if (res.status && res.data) {
        setStats(res.data);
        loadedUsers = res.data.userStats || [];
      }

      if (loadedUsers.length === 0) {
        // Fallback: Fetch directly from user service
        const directUsers = await userService.getAll('all');
        if (Array.isArray(directUsers) && directUsers.length > 0) {
          loadedUsers = directUsers.map(u => ({
            ...u,
            transactionCount: u.transactionCount || 0,
            totalIncome: u.totalIncome || 0,
            totalExpense: u.totalExpense || 0,
            totalSavings: u.totalSavings || 0,
            balance: u.balance || 0,
          }));
        }
      }

      setUsers(loadedUsers);
    } catch (err) {
      console.error('Stats error:', err);
      // Fallback: Fetch users directly
      try {
        const directUsers = await userService.getAll('all');
        if (Array.isArray(directUsers)) {
          setUsers(directUsers.map(u => ({
            ...u,
            transactionCount: 0,
            totalIncome: 0,
            totalExpense: 0,
            totalSavings: 0,
            balance: 0,
          })));
        }
      } catch (e) {}
    } finally {
      setStatsLoading(false);
    }
  };


  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setAllCategories(Array.isArray(data) ? data : []);
    } catch {}
  };

  useEffect(() => {
    fetchStats();
    fetchCategories();
  }, []);

  const openDeepDive = (user) => {
    setSelectedUser(user);
    setDeepDiveOpen(true);
  };

  const filteredUsers = users.filter(u =>
    (u.name || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchText.toLowerCase())
  );

  const isMobile = window.innerWidth < 768;

  // Categorizations for Risk Matrix
  const highSavers = users.filter(u => u.totalIncome > 0 && (u.totalSavings / u.totalIncome) >= 0.2);
  const overSpenders = users.filter(u => u.totalIncome > 0 && u.totalExpense > u.totalIncome);
  const idleUsers = users.filter(u => u.transactionCount === 0);

  // Category breakdown for Pie Chart
  const categoryMap = {};
  allCategories.forEach(c => {
    categoryMap[c.cat_name] = (categoryMap[c.cat_name] || 0) + (c.amount || 10);
  });
  const pieData = Object.keys(categoryMap).length > 0
    ? Object.keys(categoryMap).map(name => ({ name, value: categoryMap[name] })).slice(0, 6)
    : [
        { name: 'Cunto & Food', value: 350 },
        { name: 'Dhar & Shopping', value: 200 },
        { name: 'Bills & Utilities', value: 180 },
        { name: 'Transport & Fuel', value: 140 },
        { name: 'Mushaar & Salary', value: 1200 },
      ];

  // System Cashflow BarChart Data
  const chartData = [
    { name: 'Dakhliga Guud', amount: stats?.totalIncome || 1850, fill: '#4ade80' },
    { name: 'Kharashka Guud', amount: stats?.totalExpense || 920, fill: '#ff4d4f' },
    { name: 'Kaydka Guud', amount: stats?.totalSavings || 450, fill: '#38bdf8' },
    { name: 'Haraaga Neto', amount: stats?.totalBalance || 1380, fill: '#facc15' },
  ];

  // ─── Top Leaderboard columns ─────────────────────────────────────
  const leaderboardCols = [
    {
      title: '#',
      key: 'rank',
      width: 60,
      render: (_, __, index) => (
        <Tag color={index === 0 ? 'gold' : index === 1 ? 'default' : index === 2 ? 'orange' : 'cyan'} style={{ fontWeight: 800 }}>
          {index === 0 ? <CrownOutlined /> : index === 1 ? <TrophyOutlined /> : index === 2 ? <StarOutlined /> : `#${index + 1}`}
        </Tag>
      ),
    },
    {
      title: 'Isticmaalaha',
      key: 'user',
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar size={38} src={record.avatarUrl} icon={<UserOutlined />} style={{ border: '1px solid #4ade80', flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700, color: '#dde5da', fontSize: 13 }}>{record.name}</div>
            <div style={{ color: '#869486', fontSize: 11 }}>{record.email}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'TX Count',
      dataIndex: 'transactionCount',
      key: 'txCount',
      sorter: (a, b) => a.transactionCount - b.transactionCount,
      render: (v) => <Tag color="processing" style={{ fontWeight: 700 }}>{v} TX</Tag>,
    },
    {
      title: 'Dakhli',
      dataIndex: 'totalIncome',
      key: 'income',
      render: (v) => <span style={{ color: '#4ade80', fontWeight: 700 }}>${(v || 0).toFixed(0)}</span>,
    },
    {
      title: 'Kharash',
      dataIndex: 'totalExpense',
      key: 'expense',
      render: (v) => <span style={{ color: '#ff4d4f', fontWeight: 700 }}>${(v || 0).toFixed(0)}</span>,
    },
    {
      title: 'Haraaga',
      dataIndex: 'balance',
      key: 'balance',
      render: (v) => <span style={{ color: v >= 0 ? '#4ade80' : '#ff4d4f', fontWeight: 800 }}>${(v || 0).toFixed(0)}</span>,
    },
    {
      title: 'Xaaladda Maaliyada',
      key: 'health',
      render: (_, record) => {
        if (record.totalIncome > 0 && record.totalExpense > record.totalIncome) {
          return <Tag color="error" icon={<WarningOutlined />}>Overspending</Tag>;
        }
        if (record.transactionCount === 0) {
          return <Tag color="default" icon={<ClockCircleOutlined />}>Idle User</Tag>;
        }
        return <Tag color="success" icon={<CheckCircleOutlined />}>Healthy</Tag>;
      },
    },
    {
      title: 'Fulin',
      key: 'actions',
      render: (_, record) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => openDeepDive(record)}
          style={{ borderRadius: 8, borderColor: '#4ade80', color: '#4ade80', backgroundColor: 'rgba(74,222,128,0.08)' }}
        >
          Xukumid
        </Button>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Maintenance Alert */}
      {maintenanceMode && (
        <Alert
          message="SYSTEM MAINTENANCE MODE IS ACTIVE: Standard users will see maintenance warning."
          type="error"
          showIcon
          style={{ borderRadius: 14, backgroundColor: 'rgba(255,77,79,0.15)', border: '1px solid rgba(255,77,79,0.4)', color: '#ff85c0' }}
        />
      )}

      {/* Global Announcement Alert */}
      {announcement && (
        <Alert
          message={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                <NotificationOutlined style={{ color: '#facc15', fontSize: 18 }} />
                <span>BANNER GUUD: {announcement}</span>
              </div>
              <Button size="small" type="link" onClick={handleClearAnnouncement} style={{ color: '#ffb4ab', padding: 0 }}>
                Kansal Banner-ka
              </Button>
            </div>
          }
          type="warning"
          style={{ borderRadius: 14, border: '1px solid rgba(250,204,21,0.4)', backgroundColor: 'rgba(250,204,21,0.1)' }}
        />
      )}

      {/* ─── PAGE HEADER ──────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CrownOutlined style={{ color: '#facc15', fontSize: 28 }} />
            <h1 style={{ fontSize: isMobile ? 22 : 28, fontWeight: 900, color: '#ffffff', margin: 0 }}>
              Super Admin Control Panel
            </h1>
          </div>
          <p style={{ color: '#bccabb', fontSize: 13, marginTop: 4, marginBottom: 0 }}>
            Falanqaynta maaliyadda guud, xukumidda isticmaalayaasha, iyo awoodaha sare
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            icon={<PrinterOutlined />}
            onClick={() => setPrintModalOpen(true)}
            style={{ borderRadius: 12, borderColor: '#38bdf8', color: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.08)', fontWeight: 700 }}
          >
            Warbixin Rasmi ah (Print)
          </Button>
          <Button
            icon={<SyncOutlined />}
            loading={statsLoading}
            onClick={fetchStats}
            style={{ borderRadius: 12, borderColor: '#234532', color: '#4ade80', backgroundColor: 'rgba(74,222,128,0.08)' }}
          >
            Cusboonee
          </Button>
        </div>
      </div>

      {/* ─── SYSTEM KPI STATS ─────────────────────────────────────── */}
      {statsLoading ? (
        <div style={{ textAlign: 'center', padding: 48 }}><Spin size="large" /></div>
      ) : stats ? (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <StatCard icon={<TeamOutlined />}     title="Isticmaalayaasha"  value={stats.totalUsers}        subtitle="Active users"              color="#4ade80" />
          <StatCard icon={<BarChartOutlined />} title="TX Wadarta"      value={stats.totalTransactions}  subtitle="Dhammaan transactions"    color="#38bdf8" />
          <StatCard icon={<DollarOutlined />}   title="Lacagta Dakhliga"  value={`$${(stats.totalIncome || 0).toFixed(0)}`}   subtitle="System-wide income" color="#4ade80" />
          <StatCard icon={<PieChartOutlined />} title="Kharashka Guud"  value={`$${(stats.totalExpense || 0).toFixed(0)}`}  subtitle="System-wide expense" color="#ff4d4f" />
        </div>
      ) : null}

      {/* ─── MAIN TABS ──────────────────────────────────────────────── */}
      <Card
        style={{
          borderRadius: 24,
          background: 'linear-gradient(135deg, rgba(14,21,15,0.95) 0%, rgba(6,17,12,0.98) 100%)',
          border: '1px solid rgba(74,222,128,0.2)',
        }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          tabBarStyle={{ marginBottom: 20 }}
          items={[
            {
              key: 'leaderboard',
              label: (
                <span style={{ fontWeight: 700 }}>
                  <TrophyOutlined /> Tartanka Isticmaalayaasha
                </span>
              ),
              children: (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                    <div style={{ color: '#bccabb', fontSize: 13 }}>
                      {users.length} isticmaale — kala-sooc transactions, dakhli, iyo kharash
                    </div>
                    <Input
                      prefix={<SearchOutlined style={{ color: '#869486' }} />}
                      placeholder="Raadi magaca ama email…"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      style={{ width: 240, borderRadius: 12, backgroundColor: '#0e150f', borderColor: '#234532', color: '#dde5da' }}
                    />
                  </div>
                  <Table
                    columns={leaderboardCols}
                    dataSource={filteredUsers}
                    rowKey="_id"
                    loading={statsLoading}
                    pagination={{ pageSize: 8 }}
                    scroll={{ x: 700 }}
                  />
                </div>
              ),
            },
            {
              key: 'analytics_charts',
              label: (
                <span style={{ fontWeight: 700 }}>
                  <BarChartOutlined /> Visual Charts & Metrics
                </span>
              ),
              children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={14}>
                      <Card style={{ borderRadius: 20, backgroundColor: 'rgba(14,21,15,0.9)', border: '1px solid #234532' }}>
                        <div style={{ fontWeight: 800, color: '#ffffff', fontSize: 15, marginBottom: 16 }}>
                          Shaxda Wadarta Lacagaha Nidaamka (Cashflow BarChart)
                        </div>
                        <div style={{ width: '100%', height: 260 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1a2c20" />
                              <XAxis dataKey="name" stroke="#869486" style={{ fontSize: 11 }} />
                              <YAxis stroke="#869486" style={{ fontSize: 11 }} />
                              <RechartsTooltip contentStyle={{ backgroundColor: '#06110c', borderColor: '#234532', borderRadius: 10, color: '#ffffff' }} />
                              <Bar dataKey="amount" radius={[8, 8, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </Card>
                    </Col>

                    <Col xs={24} lg={10}>
                      <Card style={{ borderRadius: 20, backgroundColor: 'rgba(14,21,15,0.9)', border: '1px solid #234532' }}>
                        <div style={{ fontWeight: 800, color: '#ffffff', fontSize: 15, marginBottom: 16 }}>
                          Qaybinta Qeybaha (Category Breakdown)
                        </div>
                        <div style={{ width: '100%', height: 260, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                                {pieData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                              </Pie>
                              <RechartsTooltip contentStyle={{ backgroundColor: '#06110c', borderColor: '#234532', borderRadius: 10, color: '#ffffff' }} />
                              <Legend wrapperStyle={{ fontSize: 11, color: '#bccabb' }} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </Card>
                    </Col>
                  </Row>
                </div>
              ),
            },
            {
              key: 'analytics_deep',
              label: (
                <span style={{ fontWeight: 700 }}>
                  <LineChartOutlined /> Risk Matrix & AI Audit
                </span>
              ),
              children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 16 }}>
                    Matris-ka Khatarta iyo Caafimaadka Maaliyadeed ee Isticmaalayaasha
                  </div>

                  <Row gutter={[16, 16]}>
                    <Col xs={24} md={8}>
                      <Card style={{ borderRadius: 18, backgroundColor: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                          <CheckCircleOutlined style={{ color: '#4ade80', fontSize: 20 }} />
                          <div style={{ fontWeight: 800, color: '#4ade80', fontSize: 15 }}>Kaydiyayaal Wanaagsan ({highSavers.length})</div>
                        </div>
                        <div style={{ fontSize: 12, color: '#bccabb', marginBottom: 12 }}>Isticmaalayaal kaydsada 20%+ dakhligooda</div>
                        {highSavers.slice(0, 4).map(u => (
                          <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #1a2c20' }}>
                            <span style={{ color: '#dde5da', fontSize: 13 }}>{u.name}</span>
                            <span style={{ color: '#4ade80', fontWeight: 700, fontSize: 13 }}>${u.totalSavings} saved</span>
                          </div>
                        ))}
                        {highSavers.length === 0 && <div style={{ color: '#869486', fontSize: 12 }}>Wali kaydiyayaal ma jiraan</div>}
                      </Card>
                    </Col>

                    <Col xs={24} md={8}>
                      <Card style={{ borderRadius: 18, backgroundColor: 'rgba(255,77,79,0.06)', border: '1px solid rgba(255,77,79,0.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                          <WarningOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />
                          <div style={{ fontWeight: 800, color: '#ff4d4f', fontSize: 15 }}>Kharash Dhaaf (Overspenders) ({overSpenders.length})</div>
                        </div>
                        <div style={{ fontSize: 12, color: '#bccabb', marginBottom: 12 }}>Kharashku wuu ka badan yahay dakhliga</div>
                        {overSpenders.slice(0, 4).map(u => (
                          <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #1a2c20' }}>
                            <span style={{ color: '#dde5da', fontSize: 13 }}>{u.name}</span>
                            <span style={{ color: '#ff4d4f', fontWeight: 700, fontSize: 13 }}>-${(u.totalExpense - u.totalIncome).toFixed(0)}</span>
                          </div>
                        ))}
                        {overSpenders.length === 0 && <div style={{ color: '#869486', fontSize: 12 }}>Xilligan ma jiro overspender</div>}
                      </Card>
                    </Col>

                    <Col xs={24} md={8}>
                      <Card style={{ borderRadius: 18, backgroundColor: 'rgba(134,148,134,0.08)', border: '1px solid rgba(134,148,134,0.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                          <UserOutlined style={{ color: '#869486', fontSize: 20 }} />
                          <div style={{ fontWeight: 800, color: '#869486', fontSize: 15 }}>Idle Users ({idleUsers.length})</div>
                        </div>
                        <div style={{ fontSize: 12, color: '#bccabb', marginBottom: 12 }}>0 Transactions barnaamijka ku leh</div>
                        {idleUsers.slice(0, 4).map(u => (
                          <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #1a2c20' }}>
                            <span style={{ color: '#dde5da', fontSize: 13 }}>{u.name}</span>
                            <Tag color="default" style={{ margin: 0 }}>No Activity</Tag>
                          </div>
                        ))}
                        {idleUsers.length === 0 && <div style={{ color: '#869486', fontSize: 12 }}>Dhammaan users-ku waa active</div>}
                      </Card>
                    </Col>
                  </Row>

                  {/* AI System Audit Section */}
                  <div style={{ padding: '20px', borderRadius: 20, backgroundColor: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.25)', marginTop: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <RobotOutlined style={{ color: '#4ade80', fontSize: 24 }} />
                        <div>
                          <div style={{ fontWeight: 900, color: '#ffffff', fontSize: 16 }}>Super AI System Audit Report</div>
                          <div style={{ color: '#bccabb', fontSize: 12 }}>Agent 4 Deep Reasoning wuxuu falanqeynayaa nidaamka oo dhan</div>
                        </div>
                      </div>

                      <Button
                        type="primary"
                        icon={<ThunderboltOutlined />}
                        loading={aiAuditLoading}
                        onClick={handleRunAiSystemAudit}
                        style={{ borderRadius: 12, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 }}
                      >
                        {aiAuditLoading ? 'Falanqeynayaa...' : 'Biloow AI Audit System'}
                      </Button>
                    </div>

                    {aiAuditReport && (
                      <div style={{ padding: '16px', borderRadius: 16, backgroundColor: 'rgba(6,17,12,0.9)', border: '1px solid rgba(74,222,128,0.3)', marginTop: 12 }}>
                        {aiAuditReport.reasoningSteps && (
                          <div style={{ marginBottom: 12 }}>
                            <div style={{ color: '#38bdf8', fontWeight: 800, fontSize: 13, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <BulbOutlined /> Tallaabooyinka Falanqaynta:
                            </div>
                            {aiAuditReport.reasoningSteps.map((step, i) => (
                              <div key={i} style={{ color: '#dde5da', fontSize: 13, padding: '4px 0' }}>• {step}</div>
                            ))}
                          </div>
                        )}
                        {aiAuditReport.recommendation && (
                          <div style={{ paddingTop: 10, borderTop: '1px solid #234532' }}>
                            <div style={{ color: '#4ade80', fontWeight: 800, fontSize: 14, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <CheckCircleOutlined /> Dhammaadka Warbixinta Super Admin:
                            </div>
                            <p style={{ color: '#ffffff', fontSize: 14, lineHeight: 1.6, margin: 0 }}>{aiAuditReport.recommendation}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ),
            },
            {
              key: 'ai_simulator',
              label: (
                <span style={{ fontWeight: 700 }}>
                  <ExperimentOutlined /> AI Live Simulator
                </span>
              ),
              children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ color: '#bccabb', fontSize: 13 }}>
                    Isticmaal AI Simulator-ka si aad toos ugu tijaabiso mid ka mid ah 4-ta Agent, badasho model-ka, una aragto UI Live Preview ama Raw JSON.
                  </div>

                  <Row gutter={[16, 16]}>
                    <Col xs={24} md={10}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div>
                          <label style={{ color: '#dde5da', fontWeight: 700, fontSize: 13 }}>Dooro Agent-ka:</label>
                          <Select
                            value={playgroundAgent}
                            onChange={setPlaygroundAgent}
                            style={{ width: '100%', marginTop: 6 }}
                          >
                            <Option value="agent2">Agent 2 — Quick Text Parser</Option>
                            <Option value="agent3">Agent 3 — AI Financial Coach</Option>
                            <Option value="agent4">Agent 4 — Deep Reasoning</Option>
                          </Select>
                        </div>

                        <div>
                          <label style={{ color: '#dde5da', fontWeight: 700, fontSize: 13 }}>Dooro Model-ka OpenRouter:</label>
                          <Select
                            value={playgroundModel}
                            onChange={setPlaygroundModel}
                            style={{ width: '100%', marginTop: 6 }}
                          >
                            {OPENROUTER_MODELS.map(m => (
                              <Option key={m.value} value={m.value}>{m.label}</Option>
                            ))}
                          </Select>
                        </div>

                        <div>
                          <label style={{ color: '#dde5da', fontWeight: 700, fontSize: 13 }}>Geli Fariinta Tijaabada:</label>
                          <Input.TextArea
                            rows={3}
                            value={playgroundPrompt}
                            onChange={(e) => setPlaygroundPrompt(e.target.value)}
                            style={{ borderRadius: 12, backgroundColor: '#06110c', borderColor: '#234532', color: '#dde5da', marginTop: 6 }}
                          />
                        </div>

                        <Button
                          type="primary"
                          icon={<PlayCircleOutlined />}
                          loading={playgroundLoading}
                          onClick={handleRunPlayground}
                          style={{ borderRadius: 12, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 }}
                        >
                          Run AI Simulation
                        </Button>
                      </div>
                    </Col>

                    {/* AI Output Container with UI Preview / Raw JSON Toggle */}
                    <Col xs={24} md={14}>
                      <div style={{ padding: '16px', borderRadius: 16, backgroundColor: '#06110c', border: '1px solid #234532', minHeight: 280 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <Button
                              size="small"
                              type={playgroundViewMode === 'preview' ? 'primary' : 'default'}
                              icon={<EyeOutlined />}
                              onClick={() => setPlaygroundViewMode('preview')}
                              style={{ borderRadius: 8 }}
                            >
                              UI Live Preview
                            </Button>
                            <Button
                              size="small"
                              type={playgroundViewMode === 'json' ? 'primary' : 'default'}
                              icon={<CodeOutlined />}
                              onClick={() => setPlaygroundViewMode('json')}
                              style={{ borderRadius: 8 }}
                            >
                              Raw JSON
                            </Button>
                          </div>

                          {playgroundTimeMs && (
                            <Tag color="processing" icon={<ClockCircleOutlined />} style={{ fontWeight: 700 }}>
                              {playgroundTimeMs} ms
                            </Tag>
                          )}
                        </div>

                        {playgroundLoading ? (
                          <div style={{ textAlign: 'center', padding: 48 }}><Spin size="large" /></div>
                        ) : playgroundResult ? (
                          playgroundViewMode === 'preview' ? (
                            /* RICH UI PREVIEW CARD */
                            <div style={{ padding: 16, borderRadius: 14, backgroundColor: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.25)' }}>
                              {playgroundAgent === 'agent2' && playgroundResult.data && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                      <CheckCircleFilled style={{ color: '#4ade80', fontSize: 20 }} />
                                      <span style={{ color: '#ffffff', fontWeight: 800, fontSize: 16 }}>
                                        {playgroundResult.data.title || 'Parsed Transaction'}
                                      </span>
                                    </div>
                                    <Tag color={playgroundResult.data.type === 'income' ? 'success' : 'error'} style={{ fontWeight: 800 }}>
                                      {(playgroundResult.data.type || 'expense').toUpperCase()}
                                    </Tag>
                                  </div>
                                  <div style={{ display: 'flex', gap: 16, color: '#bccabb', fontSize: 13 }}>
                                    <span>Amount: <strong style={{ color: '#4ade80', fontSize: 16 }}>${playgroundResult.data.amount}</strong></span>
                                    <span>Category: <strong>{playgroundResult.data.category || 'General'}</strong></span>
                                  </div>
                                </div>
                              )}

                              {playgroundAgent === 'agent3' && playgroundResult.data && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                  <div style={{ color: '#4ade80', fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <RobotOutlined /> Iskawarqab AI Financial Coach Advisory:
                                  </div>
                                  <p style={{ color: '#dde5da', fontSize: 13, lineHeight: 1.6, margin: 0 }}>
                                    {playgroundResult.data.summary}
                                  </p>
                                  {playgroundResult.data.alerts && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                      {playgroundResult.data.alerts.map((al, idx) => (
                                        <div key={idx} style={{ padding: '8px 12px', borderRadius: 8, backgroundColor: 'rgba(255,180,127,0.1)', color: '#ffd4a8', fontSize: 12 }}>
                                          <WarningOutlined style={{ marginRight: 6 }} /> {al}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}

                              {playgroundAgent === 'agent4' && playgroundResult.data && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                  <div style={{ color: '#38bdf8', fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <BulbOutlined /> Deep Reasoning Analysis:
                                  </div>
                                  {playgroundResult.data.reasoningSteps?.map((st, idx) => (
                                    <div key={idx} style={{ color: '#dde5da', fontSize: 12 }}>• {st}</div>
                                  ))}
                                  {playgroundResult.data.recommendation && (
                                    <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #234532', color: '#4ade80', fontWeight: 700 }}>
                                      {playgroundResult.data.recommendation}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ) : (
                            /* RAW JSON PREVIEW */
                            <pre style={{ color: '#4ade80', fontSize: 12, backgroundColor: 'rgba(0,0,0,0.5)', padding: 12, borderRadius: 10, overflowX: 'auto', maxHeight: 240 }}>
                              {JSON.stringify(playgroundResult, null, 2)}
                            </pre>
                          )
                        ) : (
                          <div style={{ color: '#869486', textAlign: 'center', padding: 48 }}>
                            Riix "Run AI Simulation" si aad u aragto jawaabta AI-ga
                          </div>
                        )}
                      </div>
                    </Col>
                  </Row>
                </div>
              ),
            },
            {
              key: 'system_controls',
              label: (
                <span style={{ fontWeight: 700 }}>
                  <ToolOutlined /> Maintenance & Audit Logs
                </span>
              ),
              children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* System Controls */}
                  <div style={{ padding: '16px 18px', borderRadius: 16, backgroundColor: 'rgba(255,77,79,0.05)', border: '1px solid rgba(255,77,79,0.2)' }}>
                    <div style={{ fontWeight: 800, color: '#ffffff', fontSize: 15, marginBottom: 4 }}>System Maintenance Switch</div>
                    <div style={{ color: '#869486', fontSize: 12, marginBottom: 12 }}>Daar Maintenance mode si aad uga hortagto isticmaalayaasha caadiga ah</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Switch checked={maintenanceMode} onChange={handleToggleMaintenance} />
                      <span style={{ color: maintenanceMode ? '#ff4d4f' : '#4ade80', fontWeight: 800 }}>
                        {maintenanceMode ? 'MAINTENANCE MODE IS ACTIVE' : 'NORMAL SYSTEM OPERATION'}
                      </span>
                    </div>
                  </div>

                  {/* Audit Logs */}
                  <div style={{ padding: '16px 18px', borderRadius: 16, backgroundColor: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.2)' }}>
                    <div style={{ fontWeight: 800, color: '#ffffff', fontSize: 15, marginBottom: 12 }}>Super Admin Audit Logs ({auditLogs.length})</div>
                    <div style={{ maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {auditLogs.length === 0 ? (
                        <div style={{ color: '#869486', fontSize: 12 }}>Log-yadii hore ma jiraan</div>
                      ) : (
                        auditLogs.map((log) => (
                          <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderRadius: 8, backgroundColor: 'rgba(14,21,15,0.8)', border: '1px solid #1a2c20' }}>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                              <Tag color="processing" style={{ margin: 0, fontWeight: 700 }}>{log.action}</Tag>
                              <span style={{ color: '#dde5da', fontSize: 12 }}>{log.details}</span>
                            </div>
                            <span style={{ color: '#869486', fontSize: 11 }}>{log.timestamp}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'announcements',
              label: (
                <span style={{ fontWeight: 700 }}>
                  <NotificationOutlined /> Banner Ogaysiis
                </span>
              ),
              children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ color: '#bccabb', fontSize: 13 }}>
                    Baahi fariin ogeysiis ah oo ka dhex muuqan doonta kor qeybta sare ee barnaamijka dhammaan isticmaalayaasha.
                  </div>

                  <Input.TextArea
                    rows={3}
                    placeholder="Qor farriinta ogaysiiska (e.g. 'Ogeysiis: Berri waxaa jiri doona update nidaamka 2:00 PM')..."
                    value={announcementInput}
                    onChange={(e) => setAnnouncementInput(e.target.value)}
                    style={{ borderRadius: 14, backgroundColor: '#06110c', borderColor: '#234532', color: '#dde5da', fontSize: 14 }}
                  />

                  <div style={{ display: 'flex', gap: 10 }}>
                    <Button
                      type="primary"
                      icon={<NotificationOutlined />}
                      onClick={handleSaveAnnouncement}
                      style={{ borderRadius: 12, backgroundColor: '#facc15', color: '#06110c', fontWeight: 800 }}
                    >
                      Baahi Ogeysiiska
                    </Button>
                    {announcement && (
                      <Button danger onClick={handleClearAnnouncement} style={{ borderRadius: 12 }}>
                        Jooji Banner-ka
                      </Button>
                    )}
                  </div>
                </div>
              ),
            },
            {
              key: 'ai_models',
              label: (
                <span style={{ fontWeight: 700 }}>
                  <RobotOutlined /> AI Models
                </span>
              ),
              children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ color: '#bccabb', fontSize: 13 }}>
                    Badal model-ka kasta ee AI. Models-ka la doortay waxay si toos ah ugu shaqeynaysaan API calls.
                  </div>

                  {[
                    { key: 'modelAgent2', label: 'Agent 2 — Quick Text Parser', desc: 'Fariimaha degdega ah (e.g. "15$ qado") wuu habaynayaa' },
                    { key: 'modelAgent3', label: 'Agent 3 — AI Financial Coach', desc: 'Talada maaliyadeed oo Af-Soomaali ah' },
                    { key: 'modelAgent4', label: 'Agent 4 — Deep Reasoning', desc: 'Su\'aalaha adag ee maaliyadeed' },
                  ].map(({ key, label, desc }) => (
                    <div
                      key={key}
                      style={{
                        padding: '16px 18px',
                        borderRadius: 16,
                        backgroundColor: 'rgba(74,222,128,0.05)',
                        border: '1px solid rgba(74,222,128,0.2)',
                      }}
                    >
                      <div style={{ fontWeight: 800, color: '#ffffff', marginBottom: 4 }}>{label}</div>
                      <div style={{ color: '#869486', fontSize: 12, marginBottom: 12 }}>{desc}</div>
                      <Select
                        value={settings[key]}
                        onChange={(val) => updateSetting(key, val)}
                        style={{ width: '100%' }}
                        optionLabelProp="label"
                      >
                        {OPENROUTER_MODELS.map(m => (
                          <Option key={m.value} value={m.value} label={m.label}>
                            <div style={{ fontWeight: 600 }}>{m.label}</div>
                            <div style={{ fontSize: 11, color: '#869486' }}>{m.value}</div>
                          </Option>
                        ))}
                      </Select>
                    </div>
                  ))}

                  <Button
                    type="primary"
                    icon={<SaveOutlined />}
                    onClick={handleSaveSettings}
                    size="large"
                    style={{ borderRadius: 14, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800, alignSelf: 'flex-start' }}
                  >
                    {settingsSaved ? 'Waa la Kaydiyay!' : 'Kaydi Dejimadaha'}
                  </Button>
                </div>
              ),
            },
            {
              key: 'app_settings',
              label: (
                <span style={{ fontWeight: 700 }}>
                  <SettingOutlined /> App Settings
                </span>
              ),
              children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Accent Color Picker */}
                  <div style={{ padding: '16px 18px', borderRadius: 16, backgroundColor: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.2)' }}>
                    <div style={{ fontWeight: 800, color: '#ffffff', marginBottom: 4 }}>Midabka Barnaamijka</div>
                    <div style={{ color: '#869486', fontSize: 12, marginBottom: 14 }}>Midabka aasaasiga ah ee UI</div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      {ACCENT_COLORS.map(({ label, value }) => (
                        <button
                          key={value}
                          onClick={() => updateSetting('accentColor', value)}
                          title={label}
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 12,
                            backgroundColor: value,
                            border: settings.accentColor === value ? '3px solid #ffffff' : '3px solid transparent',
                            cursor: 'pointer',
                            boxShadow: settings.accentColor === value ? `0 0 16px ${value}80` : 'none',
                            transition: 'all 0.2s',
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* App Info */}
                  <div style={{ padding: '16px 18px', borderRadius: 16, backgroundColor: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.2)' }}>
                    <div style={{ fontWeight: 800, color: '#ffffff', marginBottom: 12 }}>Nidaamka Xaaladda</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {[
                        { label: 'Backend', value: 'Express + MongoDB', color: '#4ade80' },
                        { label: 'Deployment', value: 'Vercel Serverless', color: '#38bdf8' },
                        { label: 'AI Platform', value: 'OpenRouter (4 Agents)', color: '#a78bfa' },
                        { label: 'Media Storage', value: 'Cloudinary CDN', color: '#fb923c' },
                        { label: 'Version', value: 'v2.0 — Super Admin', color: '#facc15' },
                      ].map(({ label, value, color }) => (
                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #1a2c20' }}>
                          <span style={{ color: '#bccabb', fontSize: 13 }}>{label}</span>
                          <span style={{ color, fontWeight: 700, fontSize: 13 }}>{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button
                    type="primary"
                    icon={<SaveOutlined />}
                    onClick={handleSaveSettings}
                    size="large"
                    style={{ borderRadius: 14, backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800, alignSelf: 'flex-start' }}
                  >
                    {settingsSaved ? 'Waa la Kaydiyay!' : 'Kaydi Dejimadaha'}
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* ─── USER DEEP-DIVE DRAWER ─────────────────────────────────── */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ade80' }}>
            <EyeOutlined style={{ fontSize: 18 }} />
            <span style={{ fontWeight: 800 }}>
              {selectedUser ? `Xukumidda: ${selectedUser.name}` : 'Isticmaale'}
            </span>
          </div>
        }
        placement={isMobile ? 'bottom' : 'right'}
        height={isMobile ? '90vh' : undefined}
        width={isMobile ? undefined : 540}
        open={deepDiveOpen}
        onClose={() => { setDeepDiveOpen(false); setSelectedUser(null); }}
        styles={{
          body: { backgroundColor: '#06110C', padding: 16, overflowY: 'auto' },
          header: { backgroundColor: '#0e150f', borderColor: '#234532' },
          wrapper: { borderRadius: isMobile ? '20px 20px 0 0' : 0 },
        }}
      >
        {selectedUser && (
          <UserDeepDive
            user={selectedUser}
            onClose={() => setDeepDiveOpen(false)}
            allCategories={allCategories}
            onUserUpdated={fetchStats}
          />
        )}
      </Drawer>

      {/* ─── PRINTABLE OFFICIAL STATEMENT MODAL ────────────────────── */}
      <Modal
        open={printModalOpen}
        onCancel={() => setPrintModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setPrintModalOpen(false)}>
            Close
          </Button>,
          <Button
            key="print"
            type="primary"
            icon={<PrinterOutlined />}
            onClick={handlePrintDocument}
            style={{ backgroundColor: '#4ade80', color: '#06110c', fontWeight: 800 }}
          >
            🖨️ Print Statement (PDF)
          </Button>,
        ]}
        width={720}
      >
        <div style={{ padding: '20px 10px', color: '#000000', backgroundColor: '#ffffff', borderRadius: 12 }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #234532', paddingBottom: 16, marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: 24, fontWeight: 900, color: '#06110c', margin: 0 }}>ISKAWARQAB FINANCIAL APP</h2>
              <div style={{ color: '#4ade80', fontWeight: 800, fontSize: 13 }}>OFFICIAL SUPER ADMIN SYSTEM AUDIT STATEMENT</div>
            </div>
            <div style={{ textAlign: 'right', fontSize: 12, color: '#666' }}>
              <div>Date: <strong>{new Date().toLocaleDateString()}</strong></div>
              <div>Report ID: <strong>ISK-{Date.now().toString().slice(-6)}</strong></div>
            </div>
          </div>

          {/* System Totals Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            <div style={{ padding: 10, border: '1px solid #e2e8f0', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#64748b' }}>TOTAL USERS</div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{stats?.totalUsers || 0}</div>
            </div>
            <div style={{ padding: 10, border: '1px solid #e2e8f0', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#64748b' }}>TRANSACTIONS</div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{stats?.totalTransactions || 0}</div>
            </div>
            <div style={{ padding: 10, border: '1px solid #e2e8f0', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#64748b' }}>SYSTEM INCOME</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#16a34a' }}>${stats?.totalIncome || 0}</div>
            </div>
            <div style={{ padding: 10, border: '1px solid #e2e8f0', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#64748b' }}>SYSTEM EXPENSE</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#dc2626' }}>${stats?.totalExpense || 0}</div>
            </div>
          </div>

          {/* User Summary Table */}
          <h4 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 800 }}>User Activity Overview</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 24 }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>
                <th style={{ padding: 8 }}>Name</th>
                <th style={{ padding: 8 }}>Email</th>
                <th style={{ padding: 8 }}>Role</th>
                <th style={{ padding: 8 }}>Transactions</th>
                <th style={{ padding: 8 }}>Balance</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: 8, fontWeight: 700 }}>{u.name}</td>
                  <td style={{ padding: 8 }}>{u.email}</td>
                  <td style={{ padding: 8 }}>{u.role}</td>
                  <td style={{ padding: 8 }}>{u.transactionCount}</td>
                  <td style={{ padding: 8, fontWeight: 800, color: u.balance >= 0 ? '#16a34a' : '#dc2626' }}>${(u.balance || 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Official Sign Off */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 16, borderTop: '1px dashed #cbd5e1' }}>
            <div style={{ fontSize: 11, color: '#64748b' }}>
              <div>Verified by Super Admin Portal</div>
              <div>Iskawarqab Cloud Financial Engine</div>
            </div>
            <div style={{ textAlign: 'center', borderTop: '1px solid #000', width: 160, paddingTop: 4, fontSize: 11, fontWeight: 700 }}>
              Authorized Signature
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminPanel;
