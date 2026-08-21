import React, { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { Avatar, Badge, Button, Tooltip, Dropdown, Tag } from 'antd';
import {
  DashboardOutlined,
  SwapOutlined,
  TagsOutlined,
  UserOutlined,
  BarChartOutlined,
  PrinterOutlined,
  CloudUploadOutlined,
  LogoutOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import CloudinaryUploadModal from './CloudinaryUploadModal';
import ProfileSecurityModal from './ProfileSecurityModal';
import Logo from './Logo';

const AppLayout = ({ currentUser, onUpdateUserAvatar, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);

  const isAdmin = currentUser?.role === 'admin';

  // Desktop Navigation Items
  const navItems = [
    { key: '/dashboard', label: 'Dashboard', icon: <DashboardOutlined /> },
    { key: '/transactions', label: 'Transactions', icon: <SwapOutlined /> },
    { key: '/categories', label: 'Categories', icon: <TagsOutlined /> },
    { key: '/analytics', label: 'Analytics', icon: <BarChartOutlined /> },
    { key: '/receipt-generator', label: 'Receipt Generator', icon: <PrinterOutlined /> },
    ...(isAdmin ? [{ key: '/users', label: 'Users (Admin)', icon: <UserOutlined /> }] : []),
  ];

  const userMenuItems = [
    {
      key: 'security',
      label: 'Profile & Security Settings',
      icon: <SafetyCertificateOutlined style={{ color: '#4ade80' }} />,
      onClick: () => setSecurityModalOpen(true),
    },
    {
      key: 'cloudinary',
      label: 'Upload Profile Photo (Cloudinary)',
      icon: <CloudUploadOutlined style={{ color: '#4ade80' }} />,
      onClick: () => setUploadModalOpen(true),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: 'Ka bax (Logout)',
      icon: <LogoutOutlined style={{ color: '#ffb4ab' }} />,
      danger: true,
      onClick: () => {
        if (onLogout) onLogout();
        navigate('/login');
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#06110C' }}>
      {/* Mobile Top App Bar — Sticky Header */}
      <header
        className="mobile-header"
        style={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          padding: '0 14px',
          height: 60,
          backgroundColor: 'rgba(14, 21, 15, 0.97)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid #1a2c20',
          position: 'sticky',
          top: 0,
          zIndex: 200,
          boxShadow: '0 2px 20px rgba(0,0,0,0.4)',
        }}
      >
        {/* Left: Avatar + Dropdown */}
        <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomLeft">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <Avatar
              size={36}
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
              icon={<UserOutlined />}
              style={{ border: '2px solid #4ade80', flexShrink: 0 }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#4ade80', maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {currentUser?.name?.split(' ')[0] || 'User'}
              </span>
              {isAdmin && (
                <Tag color="gold" style={{ fontSize: 9, margin: 0, padding: '0 4px', lineHeight: '13px', borderRadius: 4 }}>
                  ADMIN
                </Tag>
              )}
            </div>
          </div>
        </Dropdown>

        {/* Center: Logo */}
        <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
          <Logo size="small" showTagline={false} onClick={() => navigate('/dashboard')} />
        </div>

        {/* Right: Logout Button */}
        <button
          onClick={() => { if (onLogout) onLogout(); navigate('/login'); }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            borderRadius: 10,
            border: '1px solid rgba(255,180,171,0.3)',
            backgroundColor: 'rgba(255,180,171,0.08)',
            color: '#ffb4ab',
            fontWeight: 700,
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          <LogoutOutlined style={{ fontSize: 14 }} />
          <span style={{ display: 'none' }} className="logout-label">Ka bax</span>
        </button>
      </header>

      <div style={{ display: 'flex', flex: 1, minWidth: 0 }}>
        {/* Desktop Glassmorphic Sidebar */}
        <aside
          className="desktop-sidebar glass-panel"
          style={{
            width: 260,
            padding: '24px 16px',
            flexDirection: 'column',
            position: 'fixed',
            top: 0,
            left: 0,
            height: '100vh',
            zIndex: 100,
            borderRight: '1px solid #234532',
            overflowY: 'auto',
          }}
        >
          {/* Brand Header */}
          <div style={{ marginBottom: 32, paddingLeft: 4 }}>
            <Logo size="medium" onClick={() => navigate('/dashboard')} />
          </div>

          {/* Navigation Menu */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
            {navItems.map((item) => {
              const active = location.pathname === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => navigate(item.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 16px',
                    borderRadius: 12,
                    border: 'none',
                    backgroundColor: active ? 'rgba(74, 222, 128, 0.15)' : 'transparent',
                    color: active ? '#4ade80' : '#bccabb',
                    fontWeight: active ? 700 : 500,
                    fontSize: 14,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'left',
                    boxShadow: active ? '0 0 15px rgba(74, 222, 128, 0.15)' : 'none',
                  }}
                >
                  <span style={{ fontSize: 18, display: 'flex' }}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* User Profile Footer */}
          <div style={{ paddingTop: 16, borderTop: '1px solid #234532' }}>
            <Dropdown menu={{ items: userMenuItems }} placement="topRight" trigger={['click']}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 12px',
                  borderRadius: 12,
                  cursor: 'pointer',
                  marginBottom: 10,
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(74,222,128,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <Avatar
                  src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                  icon={<UserOutlined />}
                  style={{ border: '1px solid #4ade80', flexShrink: 0 }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#dde5da', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {currentUser?.name || 'User'}
                  </span>
                  <span style={{ fontSize: 11, color: '#4ade80' }}>
                    {isAdmin ? '👑 Super Admin' : '👤 Standard User'}
                  </span>
                </div>
              </div>
            </Dropdown>

            <button
              onClick={() => { if (onLogout) onLogout(); navigate('/login'); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                padding: '11px 16px',
                borderRadius: 12,
                border: '1px solid rgba(255,180,171,0.25)',
                backgroundColor: 'rgba(255,180,171,0.07)',
                color: '#ffb4ab',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(255,180,171,0.18)'; e.currentTarget.style.borderColor = 'rgba(255,180,171,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(255,180,171,0.07)'; e.currentTarget.style.borderColor = 'rgba(255,180,171,0.25)'; }}
            >
              <LogoutOutlined style={{ fontSize: 16 }} />
              <span>Ka bax (Logout)</span>
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main
          className="app-main-content"
          style={{
            flex: 1,
            padding: '24px 20px 100px 20px',
            maxWidth: 1400,
            margin: '0 auto',
            width: '100%',
          }}
        >
          <Outlet />
        </main>
      </div>

      {/* ── Mobile Bottom Navigation Bar (Pixel Perfect & Responsive) ── */}
      <nav
        className="mobile-bottom-nav glass-panel"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          width: '100%',
          height: 68,
          backgroundColor: 'rgba(14, 21, 15, 0.97)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: '1px solid #234532',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 1000,
          padding: '0 4px',
          boxShadow: '0 -4px 25px rgba(0,0,0,0.5)',
        }}
      >
        {/* 1. Dashboard */}
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            color: location.pathname === '/dashboard' ? '#4ade80' : '#bccabb',
            cursor: 'pointer',
            padding: '4px 0',
          }}
        >
          <DashboardOutlined style={{ fontSize: 20 }} />
          <span style={{ fontSize: 10, fontWeight: 700, marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
            Dashboard
          </span>
        </button>

        {/* 2. Receipt */}
        <button
          onClick={() => navigate('/receipt-generator')}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            color: location.pathname === '/receipt-generator' ? '#4ade80' : '#bccabb',
            cursor: 'pointer',
            padding: '4px 0',
          }}
        >
          <PrinterOutlined style={{ fontSize: 20 }} />
          <span style={{ fontSize: 10, fontWeight: 700, marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
            Receipt
          </span>
        </button>

        {/* 3. Floating FAB (+) */}
        <div style={{ flexShrink: 0, width: 56, display: 'flex', justifyContent: 'center', position: 'relative', top: -14 }}>
          <button
            onClick={() => navigate('/transactions')}
            className="hero-glow"
            style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              backgroundColor: '#4ade80',
              border: '3px solid #0e150f',
              color: '#06110c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 22,
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 0 20px rgba(74, 222, 128, 0.4)',
            }}
          >
            <PlusOutlined />
          </button>
        </div>

        {/* 4. Stats */}
        <button
          onClick={() => navigate('/analytics')}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            color: location.pathname === '/analytics' ? '#4ade80' : '#bccabb',
            cursor: 'pointer',
            padding: '4px 0',
          }}
        >
          <BarChartOutlined style={{ fontSize: 20 }} />
          <span style={{ fontSize: 10, fontWeight: 700, marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
            Stats
          </span>
        </button>

        {/* 5. Avatar / Profile */}
        <button
          onClick={() => setUploadModalOpen(true)}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            color: '#bccabb',
            cursor: 'pointer',
            padding: '4px 0',
          }}
        >
          <CloudUploadOutlined style={{ fontSize: 20 }} />
          <span style={{ fontSize: 10, fontWeight: 700, marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
            Avatar
          </span>
        </button>
      </nav>

      {/* Cloudinary Upload Modal */}
      <CloudinaryUploadModal
        visible={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        currentUser={currentUser}
        onUploadSuccess={(url) => {
          if (onUpdateUserAvatar) {
            onUpdateUserAvatar(url);
          }
        }}
      />

      {/* Profile & Security Settings Modal */}
      <ProfileSecurityModal
        visible={securityModalOpen}
        onClose={() => setSecurityModalOpen(false)}
        currentUser={currentUser}
        onUserUpdated={(updatedUser) => {
          if (onUpdateUserAvatar) {
            if (typeof updatedUser === 'object') {
              onUpdateUserAvatar(updatedUser.avatarUrl || currentUser.avatarUrl);
            } else {
              onUpdateUserAvatar(updatedUser);
            }
          }
        }}
      />
    </div>
  );
};

export default AppLayout;
