import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Row, Col, Avatar, Collapse, Tag } from 'antd';
import {
  ArrowRightOutlined,
  CheckCircleFilled,
  SafetyCertificateOutlined,
  RiseOutlined,
  ThunderboltOutlined,
  UserOutlined,
  LockOutlined,
  AppstoreOutlined,
  CreditCardOutlined,
  RightOutlined,
  SwapOutlined,
  WalletOutlined,
  PieChartOutlined,
  CloudServerOutlined,
  DatabaseOutlined,
  RobotOutlined,
} from '@ant-design/icons';

import Logo from '../components/Logo';

const LandingHome = ({ currentUser }) => {
  const navigate = useNavigate();

  const faqItems = [
    {
      key: '1',
      label: 'Waa maxay Iskawarqab, sidee buu u shaqeeyaa?',
      children: (
        <p style={{ color: '#bccabb', margin: 0, lineHeight: 1.6 }}>
          Iskawarqab waa nidaam casri ah oo maaliyadeed (Finance Tracker) oo kaa caawinaya inaad la socoto dakhligaaga (Income), kharasaadkaaga (Expenses), iyo dhigashadaada (Savings). Wuxuu ku xiran yahay Express backend iyo MongoDB database.
        </p>
      ),
    },
    {
      key: '2',
      label: 'Sidee Cloudinary CDN loogu isticmaalaa sawirrada?',
      children: (
        <p style={{ color: '#bccabb', margin: 0, lineHeight: 1.6 }}>
          Iskawarqab wuxuu si toos ah ugu xiran yahay Cloudinary Cloud CDN (`duzuguldp`). Waxaad si fudud ugu upload-garayn kartaa sawirradaada profile-ka ama dukumiintiyada si loogu kaydiyo cloud-ka ugu dheeraynta badan.
        </p>
      ),
    },
    {
      key: '3',
      label: 'Ma ku maamuli karaa dhowr user hal mar?',
      children: (
        <p style={{ color: '#bccabb', margin: 0, lineHeight: 1.6 }}>
          Haa! Nidaamku wuxuu leeyahay Multi-User Management oo aad ugu samayn karto users badan, meel walbana aad kaga bedeli karto active user-ka maamulaya transactions-ka.
        </p>
      ),
    },
    {
      key: '4',
      label: 'Ma leeyahay shaxanno (Analytics Charts) iyo AI Coach?',
      children: (
        <p style={{ color: '#bccabb', margin: 0, lineHeight: 1.6 }}>
          Haa, Iskawarqab wuxuu leeyahay qeybta Spending Analytics oo adeegsanaysa Recharts iyo 4 AI Agents oo kuu falanqaynaya miisaaniyadda Af-Soomaali nadiif ah.
        </p>
      ),
    },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#040d07', color: '#dde5da', overflowX: 'hidden' }}>
      {/* ── 1. Top Navigation Bar (GreenBank Fintech Style) ── */}
      <header
        style={{
          maxWidth: 1300,
          margin: '0 auto',
          padding: '20px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          backgroundColor: 'rgba(4, 13, 7, 0.9)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid #142b1a',
        }}
      >
        <Logo size="medium" onClick={() => navigate('/')} />

        <nav className="desktop-header" style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
          <a href="#why-us" style={{ color: '#bccabb', textDecoration: 'none', fontWeight: 500, fontSize: 14 }}>Why Us</a>
          <a href="#services" style={{ color: '#bccabb', textDecoration: 'none', fontWeight: 500, fontSize: 14 }}>Services</a>
          <a href="#process" style={{ color: '#bccabb', textDecoration: 'none', fontWeight: 500, fontSize: 14 }}>Our Process</a>
          <a href="#faq" style={{ color: '#bccabb', textDecoration: 'none', fontWeight: 500, fontSize: 14 }}>FAQs</a>
        </nav>

        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          {currentUser ? (
            <Button
              type="primary"
              size="large"
              onClick={() => navigate('/dashboard')}
              style={{
                borderRadius: 24,
                backgroundColor: '#4ade80',
                color: '#06110c',
                fontWeight: 800,
                padding: '0 24px',
                fontSize: 14,
                boxShadow: '0 0 20px rgba(74, 222, 128, 0.3)',
              }}
            >
              Dashboard <ArrowRightOutlined />
            </Button>
          ) : (
            <Button
              size="large"
              onClick={() => navigate('/login')}
              style={{
                borderRadius: 24,
                borderColor: '#4ade80',
                color: '#4ade80',
                fontWeight: 700,
                backgroundColor: 'transparent',
                padding: '0 24px',
                fontSize: 14,
              }}
            >
              Soo Gal (Login)
            </Button>
          )}
        </div>
      </header>

      {/* ── 2. Hero Section ("Maaliyaddaada. Hal meel. Si fudud u maamul.") ── */}
      <section style={{ maxWidth: 1300, margin: '60px auto 80px auto', padding: '0 24px' }}>
        <Row gutter={[40, 40]} align="middle">
          {/* Hero Left Content */}
          <Col xs={24} lg={13}>
            <h1
              style={{
                fontSize: 'clamp(36px, 5.2vw, 62px)',
                fontWeight: 900,
                color: '#ffffff',
                lineHeight: 1.15,
                marginBottom: 20,
                letterSpacing: '-0.02em',
              }}
            >
              Maaliyaddaada.{' '}
              <span
                style={{
                  border: '2px solid #4ade80',
                  borderRadius: 40,
                  padding: '2px 20px',
                  display: 'inline-block',
                  color: '#4ade80',
                  margin: '4px 0',
                }}
              >
                Hal meel.
              </span>{' '}
              Si fudud u maamul.
            </h1>

            <p
              style={{
                fontSize: 'clamp(15px, 1.8vw, 18px)',
                color: '#bccabb',
                maxWidth: 560,
                lineHeight: 1.6,
                marginBottom: 32,
              }}
            >
              Halkani waa nidaamkaaga casriga ah ee maamulka maaliyadda (Finance Tracker). La socodka dakhliga, kharashka, kaydka iyo AI Advisory Af-Soomaali ah.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap', marginBottom: 40 }}>
              <Button
                type="primary"
                size="large"
                onClick={() => navigate(currentUser ? '/dashboard' : '/login')}
                style={{
                  borderRadius: 28,
                  backgroundColor: '#4ade80',
                  color: '#06110c',
                  fontWeight: 800,
                  height: 56,
                  padding: '0 36px',
                  fontSize: 16,
                  boxShadow: '0 0 30px rgba(74, 222, 128, 0.4)',
                }}
              >
                Biloow Hada <ArrowRightOutlined />
              </Button>

              {/* User Avatars Social Proof */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar.Group max={{ count: 3 }}>

                  <Avatar src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" />
                  <Avatar src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80" />
                  <Avatar src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80" />
                </Avatar.Group>
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 14 }}>10.2k+</div>
                  <div style={{ color: '#bccabb', fontSize: 11 }}>Active users around the world</div>
                </div>
              </div>
            </div>
          </Col>

          {/* Hero Right Visual: Floating Glassmorphic Emerald Credit Card */}
          <Col xs={24} lg={11} style={{ textAlign: 'center', position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                width: 320,
                height: 320,
                borderRadius: '50%',
                backgroundColor: '#22c55e',
                filter: 'blur(80px)',
                opacity: 0.4,
                top: '10%',
                right: '10%',
                zIndex: 0,
              }}
            />

            <div
              className="hero-glow hover-card"
              style={{
                position: 'relative',
                zIndex: 1,
                borderRadius: 28,
                padding: '32px 28px',
                background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.35) 0%, rgba(6, 17, 12, 0.9) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(74, 222, 128, 0.4)',
                textAlign: 'left',
                transform: 'rotate(-4deg)',
                boxShadow: '0 25px 50px rgba(0,0,0,0.6)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
                <div style={{ fontSize: 24, color: '#ffffff', fontWeight: 900, fontStyle: 'italic', letterSpacing: '-0.02em' }}>
                  ISKAWARQAB
                </div>
                <div style={{ color: '#4ade80', fontSize: 24, fontWeight: 800 }}>)))</div>
              </div>

              <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, letterSpacing: '0.1em' }}>
                WALLET ACCOUNT NO.
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#ffffff', letterSpacing: '0.12em', margin: '6px 0 28px 0' }}>
                1602 0911 2019 2026
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <div style={{ fontSize: 10, color: '#bccabb', fontWeight: 700 }}>NAME</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#4ade80' }}>
                    {currentUser?.name || 'ISMACIL DAHIR'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: '#bccabb', fontWeight: 700 }}>EXP.</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#ffffff' }}>09/28</div>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </section>

      {/* ── 3. Stats Banner Row (Clean Fintech Metrics) ── */}
      <section id="why-us" style={{ maxWidth: 1200, margin: '0 auto 80px auto', padding: '0 24px' }}>
        <div
          className="glass-panel"
          style={{
            borderRadius: 24,
            padding: '36px 28px',
            border: '1px solid #1c3d26',
            backgroundColor: 'rgba(14, 31, 20, 0.7)',
          }}
        >
          <Row gutter={[24, 24]} justify="space-between" style={{ textAlign: 'center' }}>
            <Col xs={12} sm={6}>
              <div style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, color: '#ffffff' }}>10K+</div>
              <div style={{ color: '#4ade80', fontSize: 14, fontWeight: 700, marginTop: 4 }}>Active Users</div>
            </Col>
            <Col xs={12} sm={6}>
              <div style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, color: '#ffffff' }}>25K+</div>
              <div style={{ color: '#4ade80', fontSize: 14, fontWeight: 700, marginTop: 4 }}>Transactions</div>
            </Col>
            <Col xs={12} sm={6}>
              <div style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, color: '#ffffff' }}>99.9%</div>
              <div style={{ color: '#4ade80', fontSize: 14, fontWeight: 700, marginTop: 4 }}>Secure & Encrypted</div>
            </Col>
            <Col xs={12} sm={6}>
              <div style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, color: '#ffffff' }}>24/7</div>
              <div style={{ color: '#4ade80', fontSize: 14, fontWeight: 700, marginTop: 4 }}>Cloud Access</div>
            </Col>
          </Row>
        </div>
      </section>

      {/* ── 4. Tech Infrastructure & Security Badges (Clean Authentic SaaS Feel) ── */}
      <section style={{ maxWidth: 1200, margin: '0 auto 100px auto', padding: '0 24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 20,
            padding: '20px 30px',
            borderRadius: 20,
            backgroundColor: 'rgba(6, 17, 12, 0.6)',
            border: '1px solid rgba(74, 222, 128, 0.15)',
            color: '#bccabb',
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <DatabaseOutlined style={{ color: '#4ade80', fontSize: 18 }} /> MongoDB Cloud Isolation
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <RobotOutlined style={{ color: '#38bdf8', fontSize: 18 }} /> OpenRouter Multi-Agent AI
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CloudServerOutlined style={{ color: '#ffb47f', fontSize: 18 }} /> Cloudinary Global CDN
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <LockOutlined style={{ color: '#4ade80', fontSize: 18 }} /> 256-Bit SSL Protection
          </span>
        </div>
      </section>

      {/* ── 5. Services Cards (Hover Animation + Large Icons + CTA Link) ── */}
      <section id="services" style={{ maxWidth: 1200, margin: '0 auto 100px auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 36, fontWeight: 900, color: '#ffffff' }}>
            Adeegyada Maaliyadeed ee Iskawarqab
          </h2>
          <p style={{ color: '#bccabb', fontSize: 15, marginTop: 8 }}>
            Maamul oo la socod dakhligaaga, kharashaadkaaga, iyo yoolalkaaga kaydka
          </p>
        </div>

        <Row gutter={[24, 24]}>
          {/* Card 1: Track Expenses */}
          <Col xs={24} md={8}>
            <Card
              className="glass-panel hover-card"
              style={{
                borderRadius: 24,
                padding: '24px 20px',
                height: '100%',
                border: '1px solid rgba(255, 180, 171, 0.25)',
                transition: 'all 0.3s ease',
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  backgroundColor: 'rgba(255, 180, 171, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffb4ab',
                  fontSize: 26,
                  marginBottom: 20,
                }}
              >
                <CreditCardOutlined />
              </div>
              <h3 style={{ color: '#ffffff', fontSize: 20, fontWeight: 800, marginBottom: 10 }}>
                Track Expenses
              </h3>
              <p style={{ color: '#bccabb', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
                La socodka dhammaan kharashaadkaaga bishii. U qaybi qeybo (Categories) sida Cuntada, Gaadiidka, iyo Ganacsiga si aad u ilaaliso miisaaniyadda.
              </p>
              <div
                onClick={() => navigate(currentUser ? '/transactions' : '/login')}
                style={{
                  color: '#ffb4ab',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                Falanqee Kharashaadka <RightOutlined style={{ fontSize: 12 }} />
              </div>
            </Card>
          </Col>

          {/* Card 2: Manage Income */}
          <Col xs={24} md={8}>
            <Card
              className="glass-panel hover-card"
              style={{
                borderRadius: 24,
                padding: '24px 20px',
                height: '100%',
                border: '1px solid rgba(74, 222, 128, 0.3)',
                transition: 'all 0.3s ease',
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  backgroundColor: 'rgba(74, 222, 128, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4ade80',
                  fontSize: 26,
                  marginBottom: 20,
                }}
              >
                <RiseOutlined />
              </div>
              <h3 style={{ color: '#ffffff', fontSize: 20, fontWeight: 800, marginBottom: 10 }}>
                Manage Income
              </h3>
              <p style={{ color: '#bccabb', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
                Dakhli kasta oo soo gala oo ka yimaada Mushahar, Ganacsi, ama Freelance si fudud ugu diwaan geli nidaamka.
              </p>
              <div
                onClick={() => navigate(currentUser ? '/transactions' : '/login')}
                style={{
                  color: '#4ade80',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                Maamul Dakhliga <RightOutlined style={{ fontSize: 12 }} />
              </div>
            </Card>
          </Col>

          {/* Card 3: Savings Goals */}
          <Col xs={24} md={8}>
            <Card
              className="glass-panel hover-card"
              style={{
                borderRadius: 24,
                padding: '24px 20px',
                height: '100%',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                transition: 'all 0.3s ease',
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  backgroundColor: 'rgba(56, 189, 248, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#38bdf8',
                  fontSize: 26,
                  marginBottom: 20,
                }}
              >
                <WalletOutlined />
              </div>
              <h3 style={{ color: '#ffffff', fontSize: 20, fontWeight: 800, marginBottom: 10 }}>
                Savings Goals
              </h3>
              <p style={{ color: '#bccabb', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
                U dhig lacagahaaga kaydka ama ayuutada (Savings Goals). AI Coach-ku wuxuu kaa caawinayaa gaarista yoolalkaaga maaliyadeed.
              </p>
              <div
                onClick={() => navigate(currentUser ? '/analytics' : '/login')}
                style={{
                  color: '#38bdf8',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                Ayuuto & Kayd <RightOutlined style={{ fontSize: 12 }} />
              </div>
            </Card>
          </Col>
        </Row>
      </section>

      {/* ── 6. Process Section ── */}
      <section id="process" style={{ maxWidth: 1200, margin: '0 auto 120px auto', padding: '0 24px' }}>
        <Row gutter={[40, 40]} align="middle">
          <Col xs={24} md={12}>
            <h2 style={{ fontSize: 'clamp(30px, 4vw, 44px)', fontWeight: 800, color: '#ffffff', lineHeight: 1.2, marginBottom: 16 }}>
              U maamul waligaa maaliyaddaada hab dabiici ah.
            </h2>
            <p style={{ color: '#bccabb', fontSize: 16, lineHeight: 1.6, marginBottom: 28 }}>
              Waxaad leedahay awood buuxda oo aad kugu maamuli karto dakhliga, kharashka, iyo AI analytics-ka iskawarqab.
            </p>
            <Button
              type="primary"
              size="large"
              onClick={() => navigate(currentUser ? '/dashboard' : '/login')}
              style={{
                borderRadius: 24,
                backgroundColor: '#4ade80',
                color: '#06110c',
                fontWeight: 800,
                height: 50,
                padding: '0 32px',
              }}
            >
              Bilow Hada <ArrowRightOutlined />
            </Button>
          </Col>

          <Col xs={24} md={12}>
            <Card
              className="glass-panel"
              style={{
                borderRadius: 28,
                padding: 24,
                backgroundColor: 'rgba(14, 31, 20, 0.8)',
                border: '1px solid rgba(74, 222, 128, 0.3)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: 'rgba(74, 222, 128, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4ade80', fontSize: 24 }}>
                  <PieChartOutlined />
                </div>
                <div>
                  <h4 style={{ color: '#ffffff', fontSize: 18, fontWeight: 800, margin: 0 }}>Smart Financial Dashboard</h4>
                  <span style={{ color: '#bccabb', fontSize: 13 }}>Real-time stats & visual cashflow</span>
                </div>
              </div>

              <div style={{ padding: 16, borderRadius: 16, backgroundColor: '#040d07', border: '1px solid #142b1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ color: '#bccabb', fontSize: 12 }}>Dakhliga Bishan</div>
                  <div style={{ color: '#4ade80', fontSize: 22, fontWeight: 900 }}>+$4,250.00</div>
                </div>
                <Tag color="success" icon={<RiseOutlined />}>+18% increase</Tag>
              </div>
            </Card>
          </Col>
        </Row>
      </section>

      {/* ── 7. FAQ Section ── */}
      <section id="faq" style={{ maxWidth: 900, margin: '0 auto 120px auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, color: '#ffffff' }}>Su'aalaha Badanaa La Weydiiyo (FAQ)</h2>
          <p style={{ color: '#bccabb', fontSize: 14, marginTop: 4 }}>Dhamaan jawaabaha aad ka raadinayso Iskawarqab</p>
        </div>

        <Collapse
          items={faqItems}
          bordered={false}
          style={{ backgroundColor: 'transparent' }}
        />
      </section>

      {/* ── 8. Footer ── */}
      <footer style={{ borderTop: '1px solid #142b1a', backgroundColor: '#020804', padding: '40px 24px', textAlign: 'center' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
          <Logo size="small" />
          <div style={{ color: '#869486', fontSize: 13 }}>
            © {new Date().getFullYear()} Iskawarqab Finance Tracker. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingHome;
