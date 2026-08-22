import React, { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { Avatar, Dropdown, Tag, Drawer } from 'antd';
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
  AppstoreOutlined,
  RightOutlined,
  CrownOutlined,
} from '@ant-design/icons';
import CloudinaryUploadModal from './CloudinaryUploadModal';
import ProfileSecurityModal from './ProfileSecurityModal';
import Logo from './Logo';

const AppLayout = ({ currentUser, onUpdateUserAvatar, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const isAdmin = currentUser?.role === 'admin';

  // Desktop Navigation Items
  const navItems = [
    { key: '/dashboard', label: 'Dashboard', icon: <DashboardOutlined /> },
    { key: '/transactions', label: 'Transactions', icon: <SwapOutlined /> },
    { key: '/categories', label: 'Categories', icon: <TagsOutlined /> },
    { key: '/analytics', label: 'Analytics', icon: <BarChartOutlined /> },
    { key: '/receipt-generator', label: 'Receipt Generator', icon: <PrinterOutlined /> },
    ...(isAdmin ? [
      { key: '/users', label: 'Users (Admin)', icon: <UserOutlined /> },
      { key: '/admin', label: '👑 Admin Super Panel', icon: <CrownOutlined style={{ color: '#facc15' }} /> },
    ] : []),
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
      {/* ── Mobile Top App Bar (Sleek, Non-Overlapping Layout) ── */}
      <header
        className="mobile-header"
        style={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          padding: '0 12px',
          height: 62,
          backgroundColor: 'rgba(14, 21, 15, 0.98)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid #1a2c20',
          position: 'sticky',
          top: 0,
          zIndex: 200,
          boxShadow: '0 2px 20px rgba(0,0,0,0.5)',
        }}
      >
        {/* Left: Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Logo size="small" showTagline={false} onClick={() => navigate('/dashboard')} />
        </div>

        {/* Right: User Profile Pill + Red Logout Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 8px',
                borderRadius: 20,
                backgroundColor: 'rgba(74, 222, 128, 0.08)',
                border: '1px solid rgba(74, 222, 128, 0.25)',
                cursor: 'pointer',
              }}
            >
              <Avatar
                size={30}
                src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                icon={<UserOutlined />}
                style={{ border: '1px solid #4ade80', flexShrink: 0 }}
              />
              <span style={{ fontSize: 11, fontWeight: 700, color: '#4ade80', maxWidth: 75, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {currentUser?.name?.split(' ')[0] || 'User'}
              </span>
            </div>
          </Dropdown>

          {/* Prominent Red Logout Icon Button */}
          <button
            onClick={() => {
              if (onLogout) onLogout();
              navigate('/login');
            }}
            title="Ka bax (Logout)"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              padding: '6px 10px',
              borderRadius: 10,
              border: '1px solid rgba(255,180,171,0.35)',
              backgroundColor: 'rgba(255,180,171,0.12)',
              color: '#ffb4ab',
              fontWeight: 700,
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            <LogoutOutlined style={{ fontSize: 14 }} />
            <span>Logout</span>
          </button>
        </div>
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
          {/* Global Super Admin Announcement Banner */}
          {localStorage.getItem('iskawarqab_announcement') && (
            <div
              style={{
                marginBottom: 20,
                padding: '12px 18px',
                borderRadius: 16,
                backgroundColor: 'rgba(250, 204, 21, 0.12)',
                border: '1px solid rgba(250, 204, 21, 0.35)',
                color: '#fef08a',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontWeight: 700,
                fontSize: 14,
                boxShadow: '0 4px 20px rgba(250, 204, 21, 0.1)',
              }}
            >
              <span style={{ fontSize: 18 }}>📢</span>
              <span>{localStorage.getItem('iskawarqab_announcement')}</span>
            </div>
          )}
          <Outlet />
        </main>

      </div>

      {/* ── Mobile Bottom Navigation Bar (Complete: Dashboard, Transactions, FAB (+), Categories, More) ── */}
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

        {/* 2. Transactions */}
        <button
          onClick={() => navigate('/transactions')}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            color: location.pathname === '/transactions' ? '#4ade80' : '#bccabb',
            cursor: 'pointer',
            padding: '4px 0',
          }}
        >
          <SwapOutlined style={{ fontSize: 20 }} />
          <span style={{ fontSize: 10, fontWeight: 700, marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
            Transactions
          </span>
        </button>

        {/* 3. Floating FAB (+) */}
        <div style={{ flexShrink: 0, width: 52, display: 'flex', justifyContent: 'center', position: 'relative', top: -14 }}>
          <button
            onClick={() => navigate('/transactions')}
            className="hero-glow"
            style={{
              width: 48,
              height: 48,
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

        {/* 4. Categories */}
        <button
          onClick={() => navigate('/categories')}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            color: location.pathname === '/categories' ? '#4ade80' : '#bccabb',
            cursor: 'pointer',
            padding: '4px 0',
          }}
        >
          <TagsOutlined style={{ fontSize: 20 }} />
          <span style={{ fontSize: 10, fontWeight: 700, marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
            Categories
          </span>
        </button>

        {/* 5. More Menu */}
        <button
          onClick={() => setMoreMenuOpen(true)}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            color: (location.pathname === '/receipt-generator' || location.pathname === '/analytics' || location.pathname === '/users') ? '#4ade80' : '#bccabb',
            cursor: 'pointer',
            padding: '4px 0',
          }}
        >
          <AppstoreOutlined style={{ fontSize: 20 }} />
          <span style={{ fontSize: 10, fontWeight: 700, marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
            More
          </span>
        </button>
      </nav>

      {/* ── Slide-up Glassmorphic Drawer for Mobile "More" Menu ── */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#4ade80' }}>
            <AppstoreOutlined style={{ fontSize: 22 }} />
            <span style={{ fontWeight: 800, fontSize: 18 }}>Iskawarqab Mobile Menu</span>
          </div>
        }
        placement="bottom"
        onClose={() => setMoreMenuOpen(false)}
        open={moreMenuOpen}
        height="auto"
        styles={{
          body: { backgroundColor: '#06110C', padding: '20px 16px 40px 16px' },
          header: { backgroundColor: '#0e150f', borderColor: '#234532' },
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Receipt Generator */}
          <div
            onClick={() => { setMoreMenuOpen(false); navigate('/receipt-generator'); }}
            style={{
              padding: '14px 18px',
              borderRadius: 16,
              backgroundColor: 'rgba(74, 222, 128, 0.1)',
              border: '1px solid rgba(74, 222, 128, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <PrinterOutlined style={{ color: '#4ade80', fontSize: 22 }} />
              <div>
                <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 15 }}>Receipt Generator</div>
                <div style={{ color: '#bccabb', fontSize: 12 }}>Generate printable financial statements</div>
              </div>
            </div>
            <RightOutlined style={{ color: '#4ade80' }} />
          </div>

          {/* Analytics & Stats */}
          <div
            onClick={() => { setMoreMenuOpen(false); navigate('/analytics'); }}
            style={{
              padding: '14px 18px',
              borderRadius: 16,
              backgroundColor: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <BarChartOutlined style={{ color: '#38bdf8', fontSize: 22 }} />
              <div>
                <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 15 }}>Analytics & Reports</div>
                <div style={{ color: '#bccabb', fontSize: 12 }}>Detailed charts & financial metrics</div>
              </div>
            </div>
            <RightOutlined style={{ color: '#38bdf8' }} />
          </div>

          {/* Admin User Management */}
          {isAdmin && (
            <>
              <div
                onClick={() => { setMoreMenuOpen(false); navigate('/admin'); }}
                style={{
                  padding: '14px 18px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(250, 204, 21, 0.12)',
                  border: '1px solid rgba(250, 204, 21, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <CrownOutlined style={{ color: '#facc15', fontSize: 22 }} />
                  <div>
                    <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 15 }}>👑 Admin Super Panel</div>
                    <div style={{ color: '#bccabb', fontSize: 12 }}>Xog-ururinta & xukumidda system-ka</div>
                  </div>
                </div>
                <RightOutlined style={{ color: '#facc15' }} />
              </div>

              <div
                onClick={() => { setMoreMenuOpen(false); navigate('/users'); }}
                style={{
                  padding: '14px 18px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(234, 179, 8, 0.1)',
                  border: '1px solid rgba(234, 179, 8, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <UserOutlined style={{ color: '#eab308', fontSize: 22 }} />
                  <div>
                    <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 15 }}>User Management (Admin)</div>
                    <div style={{ color: '#bccabb', fontSize: 12 }}>Manage application users & roles</div>
                  </div>
                </div>
                <RightOutlined style={{ color: '#eab308' }} />
              </div>
            </>
          )}


          {/* Upload Profile Avatar */}
          <div
            onClick={() => { setMoreMenuOpen(false); setUploadModalOpen(true); }}
            style={{
              padding: '14px 18px',
              borderRadius: 16,
              backgroundColor: 'rgba(192, 132, 252, 0.1)',
              border: '1px solid rgba(192, 132, 252, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <CloudUploadOutlined style={{ color: '#c084fc', fontSize: 22 }} />
              <div>
                <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 15 }}>Upload Profile Photo</div>
                <div style={{ color: '#bccabb', fontSize: 12 }}>Cloudinary avatar upload</div>
              </div>
            </div>
            <RightOutlined style={{ color: '#c084fc' }} />
          </div>

          {/* Profile & Security Settings */}
          <div
            onClick={() => { setMoreMenuOpen(false); setSecurityModalOpen(true); }}
            style={{
              padding: '14px 18px',
              borderRadius: 16,
              backgroundColor: 'rgba(74, 222, 128, 0.08)',
              border: '1px solid rgba(74, 222, 128, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <SafetyCertificateOutlined style={{ color: '#4ade80', fontSize: 22 }} />
              <div>
                <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 15 }}>Profile & Security Settings</div>
                <div style={{ color: '#bccabb', fontSize: 12 }}>Update password & credentials</div>
              </div>
            </div>
            <RightOutlined style={{ color: '#4ade80' }} />
          </div>

          {/* Logout */}
          <div
            onClick={() => { setMoreMenuOpen(false); if (onLogout) onLogout(); navigate('/login'); }}
            style={{
              padding: '14px 18px',
              borderRadius: 16,
              backgroundColor: 'rgba(255, 180, 171, 0.08)',
              border: '1px solid rgba(255, 180, 171, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <LogoutOutlined style={{ color: '#ffb4ab', fontSize: 22 }} />
              <div>
                <div style={{ color: '#ffb4ab', fontWeight: 800, fontSize: 15 }}>Ka bax (Logout)</div>
                <div style={{ color: '#bccabb', fontSize: 12 }}>Sign out of your session</div>
              </div>
            </div>
            <RightOutlined style={{ color: '#ffb4ab' }} />
          </div>
        </div>
      </Drawer>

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
