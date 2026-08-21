import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, message, Alert, Divider } from 'antd';
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  ArrowLeftOutlined,
  EyeInvisibleOutlined,
  EyeTwoTone,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { userService } from '../services/api';
import Logo from '../components/Logo';

// Password strength checker
const getPasswordStrength = (password) => {
  if (!password) return { level: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { level: 1, label: 'Aad u daciif (Weak)', color: '#ff4d4f' };
  if (score <= 2) return { level: 2, label: 'Dhexdhexaad (Fair)', color: '#fa8c16' };
  if (score <= 3) return { level: 3, label: 'Fiican (Good)', color: '#1677ff' };
  return { level: 4, label: 'Xoogan (Strong)', color: '#4ade80' };
};

const LoginAuth = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [mounted, setMounted] = useState(false);

  const [loginForm] = Form.useForm();
  const [registerForm] = Form.useForm();

  // Mount animation
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  // Clear alerts on mode switch
  const switchMode = (newMode) => {
    setMode(newMode);
    setServerError('');
    setSuccessMsg('');
  };

  // ── LOGIN ──
  const handleLoginSubmit = async (values) => {
    setLoading(true);
    setServerError('');
    setSuccessMsg('');
    try {
      const res = await userService.login({ email: values.email, password: values.password });
      if (res.user) {
        message.success('Soo dhawoow! Login si guul leh ayaa loo sameyay');
        if (onLoginSuccess) {
          onLoginSuccess(res.user);
        }
        navigate('/dashboard');
      } else {
        setServerError(res.error || 'Cillad ayaa ka dhacday login-ka');
      }
    } catch (err) {
      setServerError(
        err.response?.data?.error || err.response?.data?.message || 'Cillad ayaa ka dhacday login-ka'
      );
    } finally {
      setLoading(false);
    }
  };

  // ── REGISTER ──
  const handleRegisterSubmit = async (values) => {
    setLoading(true);
    setServerError('');
    setSuccessMsg('');
    try {
      const res = await userService.register({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      if (res.user) {
        if (res.user.isApproved) {
          message.success('Account-kaaga waa la abuuray lana approved-gareeyay!');
          if (onLoginSuccess) onLoginSuccess(res.user);
          navigate('/dashboard');
        } else {
          setSuccessMsg(
            'Account-kaaga si guul leh ayaa loo diwaan geliyay! Wuxuu sugaayaa Approval-ka Admin-ka ah ka hor inta aadan soo galin.'
          );
          registerForm.resetFields();
          setRegisterPassword('');
        }
      } else {
        setServerError(res.error || 'Cillad ayaa ka dhacday diwaan gelinta');
      }
    } catch (err) {
      setServerError(
        err.response?.data?.error || err.response?.data?.message || 'Cillad ayaa ka dhacday diwaan gelinta'
      );
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(registerPassword);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#06110C',
        color: '#dde5da',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background radial glow */}
      <div
        style={{
          position: 'absolute',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(74, 222, 128, 0.12) 0%, rgba(0,0,0,0) 70%)',
          top: '-10%',
          left: '50%',
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
        }}
      />

      {/* Card container with mount animation */}
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(24px)',
          transition: 'opacity 0.4s ease, transform 0.4s ease',
        }}
      >
        {/* Clean Non-Overlapping Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/')}
            style={{
              color: '#4ade80',
              fontWeight: 600,
              fontSize: 13,
              padding: 0,
            }}
          >
            ← Ku noqo Home
          </Button>

          <span style={{ fontSize: 11, color: '#bccabb', fontWeight: 600 }}>ISKAWARQAB AUTH</span>
        </div>

        {/* Logo Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Logo size="large" onClick={() => navigate('/')} />
        </div>

        {/* Mode Toggle Buttons */}
        <div
          style={{
            display: 'flex',
            background: '#0e150f',
            borderRadius: 16,
            padding: 4,
            marginBottom: 24,
            border: '1px solid #234532',
          }}
        >
          {['login', 'register'].map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              style={{
                flex: 1,
                padding: '10px 0',
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: 14,
                transition: 'all 0.25s ease',
                background: mode === m
                  ? 'linear-gradient(135deg, #4ade80, #16a34a)'
                  : 'transparent',
                color: mode === m ? '#06110c' : '#869486',
                boxShadow: mode === m ? '0 4px 12px rgba(74,222,128,0.3)' : 'none',
              }}
            >
              {m === 'login' ? '🔑 Soo Gal (Login)' : '✨ Diiwaan Geli (Register)'}
            </button>
          ))}
        </div>

        {/* Alerts */}
        {serverError && (
          <Alert
            message={serverError}
            type="error"
            showIcon
            closable
            onClose={() => setServerError('')}
            style={{
              marginBottom: 20,
              borderRadius: 12,
              backgroundColor: 'rgba(255,77,79,0.12)',
              border: '1px solid rgba(255,77,79,0.3)',
              color: '#ff4d4f',
            }}
          />
        )}

        {successMsg && (
          <Alert
            message={successMsg}
            type="success"
            showIcon
            style={{
              marginBottom: 20,
              borderRadius: 12,
              backgroundColor: 'rgba(74,222,128,0.12)',
              border: '1px solid rgba(74,222,128,0.3)',
              color: '#4ade80',
            }}
          />
        )}

        {/* Auth Glass Panel */}
        <div
          className="glass-panel"
          style={{
            borderRadius: 24,
            padding: '28px 24px',
            border: '1px solid #234532',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
          }}
        >
          {mode === 'login' ? (
            /* LOGIN FORM */
            <Form form={loginForm} layout="vertical" onFinish={handleLoginSubmit} requiredMark={false}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#ffffff', margin: 0 }}>
                  Soo dhawoow dib 👋
                </h2>
                <p style={{ color: '#bccabb', fontSize: 13, marginTop: 4 }}>
                  Email-kaaga iyo password-kaaga geli si aad u galto dashboard-ka
                </p>
              </div>

              <Form.Item
                name="email"
                label={<span style={{ color: '#dde5da', fontWeight: 600, fontSize: 13 }}>Email Address</span>}
                rules={[
                  { required: true, message: 'Fadlan geli email-kaaga' },
                  { type: 'email', message: 'Fadlan geli email sax ah' },
                ]}
              >
                <Input
                  prefix={<MailOutlined style={{ color: '#4ade80', marginRight: 6 }} />}
                  placeholder="user@example.com"
                  size="large"
                  style={{
                    borderRadius: 12,
                    backgroundColor: '#0e150f',
                    borderColor: '#234532',
                    color: '#ffffff',
                  }}
                />
              </Form.Item>

              <Form.Item
                name="password"
                label={<span style={{ color: '#dde5da', fontWeight: 600, fontSize: 13 }}>Password</span>}
                rules={[{ required: true, message: 'Fadlan geli password-kaaga' }]}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: '#4ade80', marginRight: 6 }} />}
                  placeholder="••••••••"
                  size="large"
                  iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#4ade80" /> : <EyeInvisibleOutlined style={{ color: '#bccabb' }} />)}
                  style={{
                    borderRadius: 12,
                    backgroundColor: '#0e150f',
                    borderColor: '#234532',
                    color: '#ffffff',
                  }}
                />
              </Form.Item>

              <Form.Item style={{ marginBottom: 0, marginTop: 28 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                  size="large"
                  style={{
                    borderRadius: 12,
                    backgroundColor: '#4ade80',
                    color: '#06110c',
                    fontWeight: 800,
                    fontSize: 16,
                    height: 48,
                    boxShadow: '0 0 20px rgba(74,222,128,0.3)',
                  }}
                >
                  🔔 Login To Iskawarqab
                </Button>
              </Form.Item>

              <Divider style={{ borderColor: '#234532', margin: '20px 0', color: '#bccabb', fontSize: 12 }}>
                account ma haysatid?
              </Divider>

              <Button
                block
                size="large"
                onClick={() => switchMode('register')}
                style={{
                  borderRadius: 12,
                  borderColor: '#234532',
                  backgroundColor: '#0e150f',
                  color: '#4ade80',
                  fontWeight: 700,
                }}
              >
                ✨ Abuur Account Cusub
              </Button>
            </Form>
          ) : (
            /* REGISTER FORM */
            <Form form={registerForm} layout="vertical" onFinish={handleRegisterSubmit} requiredMark={false}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#ffffff', margin: 0 }}>
                  Abuur Account Cusub ✨
                </h2>
                <p style={{ color: '#bccabb', fontSize: 13, marginTop: 4 }}>
                  Geli faahfaahintaada si aad isu diwaan geliso
                </p>
              </div>

              <Form.Item
                name="name"
                label={<span style={{ color: '#dde5da', fontWeight: 600, fontSize: 13 }}>Magacaaga Buuxa (Full Name)</span>}
                rules={[{ required: true, message: 'Fadlan geli magacaaga buuxa' }]}
              >
                <Input
                  prefix={<UserOutlined style={{ color: '#4ade80', marginRight: 6 }} />}
                  placeholder="Magacaaga iyo Aabahaa"
                  size="large"
                  style={{
                    borderRadius: 12,
                    backgroundColor: '#0e150f',
                    borderColor: '#234532',
                    color: '#ffffff',
                  }}
                />
              </Form.Item>

              <Form.Item
                name="email"
                label={<span style={{ color: '#dde5da', fontWeight: 600, fontSize: 13 }}>Email Address</span>}
                rules={[
                  { required: true, message: 'Fadlan geli email-kaaga' },
                  { type: 'email', message: 'Fadlan geli email sax ah' },
                ]}
              >
                <Input
                  prefix={<MailOutlined style={{ color: '#4ade80', marginRight: 6 }} />}
                  placeholder="user@example.com"
                  size="large"
                  style={{
                    borderRadius: 12,
                    backgroundColor: '#0e150f',
                    borderColor: '#234532',
                    color: '#ffffff',
                  }}
                />
              </Form.Item>

              <Form.Item
                name="password"
                label={<span style={{ color: '#dde5da', fontWeight: 600, fontSize: 13 }}>Password (Ugu yaraan 6 xaraf)</span>}
                rules={[
                  { required: true, message: 'Fadlan geli password' },
                  { min: 6, message: 'Password-ku waa inuu u dhowyahay 6 xaraf' },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: '#4ade80', marginRight: 6 }} />}
                  placeholder="••••••••"
                  size="large"
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#4ade80" /> : <EyeInvisibleOutlined style={{ color: '#bccabb' }} />)}
                  style={{
                    borderRadius: 12,
                    backgroundColor: '#0e150f',
                    borderColor: '#234532',
                    color: '#ffffff',
                  }}
                />
              </Form.Item>

              {/* Password strength meter */}
              {registerPassword && (
                <div style={{ marginTop: -10, marginBottom: 16 }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        style={{
                          flex: 1,
                          height: 4,
                          borderRadius: 2,
                          backgroundColor: step <= strength.level ? strength.color : '#234532',
                          transition: 'all 0.3s ease',
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, color: strength.color, fontWeight: 600 }}>
                    Level-ka Password-ka: {strength.label}
                  </span>
                </div>
              )}

              <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                  size="large"
                  style={{
                    borderRadius: 12,
                    backgroundColor: '#4ade80',
                    color: '#06110c',
                    fontWeight: 800,
                    fontSize: 16,
                    height: 48,
                    boxShadow: '0 0 20px rgba(74,222,128,0.3)',
                  }}
                >
                  ✨ Diiwaan Geli (Register Account)
                </Button>
              </Form.Item>

              <Divider style={{ borderColor: '#234532', margin: '20px 0', color: '#bccabb', fontSize: 12 }}>
                horay u lahayd account?
              </Divider>

              <Button
                block
                size="large"
                onClick={() => switchMode('login')}
                style={{
                  borderRadius: 12,
                  borderColor: '#234532',
                  backgroundColor: '#0e150f',
                  color: '#4ade80',
                  fontWeight: 700,
                }}
              >
                🔑 Soo Gal (Login)
              </Button>
            </Form>
          )}
        </div>

        {/* Bottom security assurance */}
        <div style={{ textAlign: 'center', marginTop: 24, color: '#bccabb', fontSize: 12 }}>
          <SafetyCertificateOutlined style={{ color: '#4ade80', marginRight: 4 }} />
          <span>256-bit encrypted · bcrypt hashed passwords · No data sold</span>
        </div>
      </div>
    </div>
  );
};

export default LoginAuth;
