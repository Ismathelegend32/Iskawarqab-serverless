import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntdApp, message } from 'antd';
import { emeraldZenithTheme } from './theme/themeConfig';
import AppLayout from './components/AppLayout';
import { userService } from './services/api';

import LandingHome from './pages/LandingHome';
import LoginAuth from './pages/LoginAuth';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Categories from './pages/Categories';
import Users from './pages/Users';
import Analytics from './pages/Analytics';
import ReceiptGenerator from './pages/ReceiptGenerator';
import AdminPanel from './pages/AdminPanel';

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('iskawarqab_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const handleLoginSuccess = (user) => {
    const userData = {
      ...user,
      avatarUrl: user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    };
    setCurrentUser(userData);
    localStorage.setItem('iskawarqab_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('iskawarqab_user');
  };

  // Permanent Avatar persistence - Saves to MongoDB backend!
  const handleUpdateAvatar = async (newUrl) => {
    if (currentUser?._id) {
      try {
        const res = await userService.update(currentUser._id, { avatarUrl: newUrl });
        const updatedAvatar = res.user?.avatarUrl || newUrl;
        const updated = { ...currentUser, avatarUrl: updatedAvatar };
        setCurrentUser(updated);
        localStorage.setItem('iskawarqab_user', JSON.stringify(updated));
        message.success('Profile picture-kaaga waa la kaydiyay abid (MongoDB & Cloudinary)!');
        return;
      } catch (err) {
        console.error('Failed to sync avatar with backend:', err);
      }
    }
    const updated = { ...currentUser, avatarUrl: newUrl };
    setCurrentUser(updated);
    localStorage.setItem('iskawarqab_user', JSON.stringify(updated));
  };

  const isAdmin = currentUser?.role === 'admin';

  return (
    <ConfigProvider theme={emeraldZenithTheme}>
      <AntdApp>
        <BrowserRouter>
          <Routes>
            {/* Public Home / Landing Page */}
            <Route path="/" element={<LandingHome currentUser={currentUser} />} />

            {/* Login & Register Auth Page */}
            <Route
              path="/login"
              element={
                currentUser ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <LoginAuth onLoginSuccess={handleLoginSuccess} />
                )
              }
            />

            {/* Protected Application Routes */}
            <Route
              element={
                currentUser ? (
                  <AppLayout
                    currentUser={currentUser}
                    onUpdateUserAvatar={handleUpdateAvatar}
                    onLogout={handleLogout}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            >
              <Route path="/dashboard" element={<Dashboard currentUser={currentUser} />} />
              <Route path="/transactions" element={<Transactions currentUser={currentUser} />} />
              <Route path="/categories" element={<Categories currentUser={currentUser} />} />
              <Route path="/analytics" element={<Analytics currentUser={currentUser} />} />
              <Route path="/receipt-generator" element={<ReceiptGenerator currentUser={currentUser} />} />

              {/* Admin Only Route for User Management */}
              <Route
                path="/users"
                element={
                  isAdmin ? (
                    <Users activeUser={currentUser} onSelectActiveUser={handleLoginSuccess} />
                  ) : (
                    <Navigate to="/dashboard" replace />
                  )
                }
              />

              {/* Admin Super Panel */}
              <Route
                path="/admin"
                element={
                  isAdmin ? (
                    <AdminPanel currentUser={currentUser} />
                  ) : (
                    <Navigate to="/dashboard" replace />
                  )
                }
              />
            </Route>

            {/* Fallback Catch-All */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AntdApp>
    </ConfigProvider>
  );
}

export default App;
