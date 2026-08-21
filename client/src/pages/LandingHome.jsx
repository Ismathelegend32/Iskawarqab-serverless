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
      label: 'Ma leeyahay shaxanno (Analytics Charts)?',
      children: (
        <p style={{ color: '#bccabb', margin: 0, lineHeight: 1.6 }}>
          Haa, Iskawarqab wuxuu leeyahay qeybta Spending Analytics oo adeegsanaysa Recharts si ay kuugu soo bandhigto Bar Charts iyo Pie Charts qeexaya allocation-ka lacagahaaga.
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
          <a href="#payments" style={{ color: '#bccabb', textDecoration: 'none', fontWeight: 500, fontSize: 14 }}>Payments</a>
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
              Contact / Soo Gal
            </Button>
          )}
        </div>
      </header>

      {/* ── 2. Hero Section ("Discover the Perfect Credit Card for You") ── */}
      <section style={{ maxWidth: 1300, margin: '60px auto 80px auto', padding: '0 24px' }}>
        <Row gutter={[40, 40]} align="middle">
          {/* Hero Left Content */}
          <Col xs={24} lg={13}>
            <h1
              style={{
                fontSize: 'clamp(36px, 5.5vw, 64px)',
                fontWeight: 800,
                color: '#ffffff',
                lineHeight: 1.15,
                marginBottom: 20,
                letterSpacing: '-0.02em',
              }}
            >
              Discover the Perfect{' '}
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
                Finance Tracker
              </span>{' '}
              for You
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
              Discover the power of our secure personal and business finance tracker. Manage income, expenses, custom categories, and savings goals with real-time analytics.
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
                Get Started <ArrowRightOutlined />
              </Button>

              {/* User Avatars Social Proof */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar.Group maxCount={3}>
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

      {/* ── 3. Stats Banner Row (4 Key Metrics) ── */}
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
              <div style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, color: '#ffffff' }}>16y</div>
              <div style={{ color: '#4ade80', fontSize: 13, fontWeight: 700, marginTop: 4 }}>Experience</div>
            </Col>
            <Col xs={12} sm={6}>
              <div style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, color: '#ffffff' }}>250+</div>
              <div style={{ color: '#4ade80', fontSize: 13, fontWeight: 700, marginTop: 4 }}>Merchant Partners</div>
            </Col>
            <Col xs={12} sm={6}>
              <div style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, color: '#ffffff' }}>18+</div>
              <div style={{ color: '#4ade80', fontSize: 13, fontWeight: 700, marginTop: 4 }}>Years Experience</div>
            </Col>
            <Col xs={12} sm={6}>
              <div style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, color: '#ffffff' }}>10.2k+</div>
              <div style={{ color: '#4ade80', fontSize: 13, fontWeight: 700, marginTop: 4 }}>Worldwide Clients</div>
            </Col>
          </Row>
        </div>
      </section>

      {/* ── 4. Brand Partners Bar (Faded Logos) ── */}
      <section style={{ maxWidth: 1200, margin: '0 auto 100px auto', padding: '0 24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 24,
            opacity: 0.5,
            fontSize: 20,
            fontWeight: 800,
            color: '#bccabb',
            letterSpacing: '0.05em',
          }}
        >
          <span>upwork</span>
          <span>Petal</span>
          <span>Rakuten</span>
          <span>The New York Times</span>
          <span>VICE</span>
          <span>DELL</span>
        </div>
      </section>

      {/* ── 5. "What do we offer?" Feature Cards ── */}
      <section id="services" style={{ maxWidth: 1200, margin: '0 auto 100px auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, color: '#ffffff' }}>
            What do we offer?
          </h2>
          <p style={{ color: '#bccabb', fontSize: 15, marginTop: 8 }}>
            Dhamaan adeegyada aad u baahan tahay si aad maaliyaddaada heer sare ugu gaarsiiso
          </p>
        </div>

        <Row gutter={[24, 24]}>
          <Col xs={24} md={8}>
            <Card className="glass-panel hover-card" style={{ borderRadius: 20, padding: 8, height: '100%' }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(74, 222, 128, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4ade80', fontSize: 20, marginBottom: 16 }}>
                <SafetyCertificateOutlined />
              </div>
              <h3 style={{ color: '#ffffff', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
                Security Guarantee
              </h3>
              <p style={{ color: '#bccabb', fontSize: 13, lineHeight: 1.6 }}>
                Your data and funds will be securely protected with 256-bit encryption & MongoDB isolation.
              </p>
            </Card>
          </Col>

          <Col xs={24} md={8}>
            <Card className="glass-panel hover-card" style={{ borderRadius: 20, padding: 8, height: '100%' }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(74, 222, 128, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4ade80', fontSize: 20, marginBottom: 16 }}>
                <RiseOutlined />
              </div>
              <h3 style={{ color: '#ffffff', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
                Investing & Savings
              </h3>
              <p style={{ color: '#bccabb', fontSize: 13, lineHeight: 1.6 }}>
                Track your savings goals, net cash flow, and income distribution automatically.
              </p>
            </Card>
          </Col>

          <Col xs={24} md={8}>
            <Card className="glass-panel hover-card" style={{ borderRadius: 20, padding: 8, height: '100%' }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(74, 222, 128, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4ade80', fontSize: 20, marginBottom: 16 }}>
                <AppstoreOutlined />
              </div>
              <h3 style={{ color: '#ffffff', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
                Multiple Method Categories
              </h3>
              <p style={{ color: '#bccabb', fontSize: 13, lineHeight: 1.6 }}>
                Categorize income, expense, and savings transactions effortlessly in real-time.
              </p>
            </Card>
          </Col>
        </Row>
      </section>

      {/* ── 6. "Design your personalized credit card" Interactive Section ── */}
      <section id="process" style={{ maxWidth: 1200, margin: '0 auto 120px auto', padding: '0 24px' }}>
        <Row gutter={[40, 40]} align="middle">
          <Col xs={24} md={12}>
            <h2 style={{ fontSize: 'clamp(30px, 4vw, 44px)', fontWeight: 800, color: '#ffffff', lineHeight: 1.2, marginBottom: 16 }}>
              Design & Master your personalized financial wallet.
            </h2>
            <p style={{ color: '#bccabb', fontSize: 16, lineHeight: 1.6, marginBottom: 28 }}>
              You have total freedom to customize your income categories, expense allocations, and savings goals for a truly powerful financial tracking experience.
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
                fontSize: 15,
                boxShadow: '0 0 20px rgba(74, 222, 128, 0.3)',
              }}
            >
              Create Financial Wallet <ArrowRightOutlined />
            </Button>
          </Col>

          {/* Stack of 3 Floating Cards Visual */}
          <Col xs={24} md={12} style={{ position: 'relative', textAlign: 'center' }}>
            <div style={{ display: 'inline-block', position: 'relative', width: '100%', maxWidth: 380 }}>
              <div
                className="glass-panel"
                style={{
                  borderRadius: 20,
                  padding: 20,
                  border: '1px solid rgba(74, 222, 128, 0.3)',
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.4) 0%, rgba(6, 17, 12, 0.9) 100%)',
                  transform: 'rotate(-6deg) translateY(-20px)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                }}
              >
                <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 13 }}>FINANCIAL WALLET</div>
                <div style={{ color: '#4ade80', fontWeight: 800, fontSize: 16, marginTop: 8 }}>1602 0911 2019 2026</div>
              </div>

              <div
                className="glass-panel"
                style={{
                  borderRadius: 20,
                  padding: 20,
                  border: '1px solid rgba(74, 222, 128, 0.5)',
                  background: 'linear-gradient(135deg, rgba(74, 222, 128, 0.6) 0%, rgba(6, 17, 12, 0.95) 100%)',
                  marginTop: -40,
                  transform: 'rotate(2deg)',
                  boxShadow: '0 25px 50px rgba(0,0,0,0.6)',
                }}
              >
                <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 13 }}>VIRTUAL DEBIT</div>
                <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 16, marginTop: 8 }}>4400 •••• •••• 9090</div>
              </div>
            </div>
          </Col>
        </Row>
      </section>

      {/* ── 7. FAQ Section ── */}
      <section id="faq" style={{ maxWidth: 900, margin: '0 auto 100px auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, color: '#ffffff' }}>
            Frequently Asked Questions
          </h2>
          <p style={{ color: '#bccabb', fontSize: 15 }}>
            Su'aalaha ugu badan ee dadku ka qabaan Iskawarqab
          </p>
        </div>

        <Collapse
          items={faqItems}
          bordered={false}
          className="glass-panel"
          style={{ borderRadius: 20, background: '#0e1f13', border: '1px solid #1c3d26' }}
        />
      </section>

      {/* ── 8. Footer ── */}
      <footer style={{ borderTop: '1px solid #142b1a', backgroundColor: '#020804', padding: '50px 24px 30px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
            <Logo size="medium" />

            <div style={{ display: 'flex', gap: 24, color: '#bccabb', fontSize: 14 }}>
              <a href="#why-us" style={{ color: '#bccabb', textDecoration: 'none' }}>Why Us</a>
              <a href="#services" style={{ color: '#bccabb', textDecoration: 'none' }}>Services</a>
              <a href="#process" style={{ color: '#bccabb', textDecoration: 'none' }}>Process</a>
              <a href="#faq" style={{ color: '#bccabb', textDecoration: 'none' }}>FAQ</a>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #142b1a', paddingTop: 24, textAlign: 'center', color: '#869486', fontSize: 13 }}>
            © 2026 Iskawarqab Finance Platform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingHome;
