import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, message, Tabs, Avatar, Tag } from 'antd';
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  SafetyCertificateOutlined,
  CloudUploadOutlined,
  KeyOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { userService } from '../services/api';
import CloudinaryUploadModal from './CloudinaryUploadModal';

const ProfileSecurityModal = ({ visible, onClose, currentUser, onUserUpdated }) => {
  const [loading, setLoading] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl || '');
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  // Detect mobile screen
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 600;

  useEffect(() => {
    if (visible && currentUser) {
      form.setFieldsValue({
        name: currentUser.name,
        email: currentUser.email,
      });
      setAvatarUrl(currentUser.avatarUrl || '');
    }
  }, [visible, currentUser, form]);


  const handleUpdateProfile = async (values) => {
    if (!currentUser?._id) return;
    setLoading(true);
    try {
      const res = await userService.update(currentUser._id, {
        name: values.name,
        avatarUrl,
      });
      message.success('Profile-kaaga si guul leh ayaa loo cusbooneysiiyay!');
      if (onUserUpdated && res.user) {
        onUserUpdated(res.user);
      }
      onClose();
    } catch (err) {
      console.error('Update profile error:', err);
      message.error(err.response?.data?.error || 'Cillad ayaa ka dhacday cusbooneysiinta profile-ka');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (values) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('Password-yada cusub isku mid ma ahan!');
      return;
    }
    if (!currentUser?._id) return;

    setLoading(true);
    try {
      const res = await userService.update(currentUser._id, {
        password: values.newPassword,
      });
      message.success('Password-kaaga si guul leh ayaa loo badalay!');
      passwordForm.resetFields();
      if (onUserUpdated && res.user) {
        onUserUpdated(res.user);
      }
      onClose();
    } catch (err) {
      console.error('Update password error:', err);
      message.error(err.response?.data?.error || 'Cillad ayaa ka dhacday badalaada password-ka');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarSuccess = async (newUrl) => {
    setAvatarUrl(newUrl);
    if (currentUser?._id) {
      try {
        const res = await userService.update(currentUser._id, { avatarUrl: newUrl });
        if (onUserUpdated && res.user) {
          onUserUpdated(res.user);
        }
      } catch (e) {
        console.error('Avatar update sync failed:', e);
      }
    }
  };

  return (
    <>
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ade80', fontSize: 16, fontWeight: 700 }}>
            <SafetyCertificateOutlined style={{ fontSize: 20 }} />
            <span>Profile &amp; Security</span>
          </div>
        }
        open={visible}
        onCancel={onClose}
        footer={null}
        destroyOnHidden
        width="min(520px, 95vw)"
        style={{ top: isMobile ? 16 : 80 }}
        styles={{
          body: { padding: isMobile ? '12px 14px 20px' : '16px 24px 24px' },
          content: { borderRadius: 20 },
        }}
      >
        {/* Profile Photo Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '12px 0 14px',
            borderBottom: '1px solid #234532',
            marginBottom: 4,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ position: 'relative' }}>
            <Avatar
              size={isMobile ? 58 : 68}
              src={avatarUrl || currentUser?.avatarUrl}
              icon={<UserOutlined />}
              style={{
                border: '2px solid #4ade80',
                boxShadow: '0 0 14px rgba(74, 222, 128, 0.3)',
                flexShrink: 0,
              }}
            />
            <button
              onClick={() => setUploadModalOpen(true)}
              title="Change Photo"
              style={{
                position: 'absolute',
                bottom: -4,
                right: -4,
                width: 24,
                height: 24,
                borderRadius: '50%',
                backgroundColor: '#4ade80',
                border: '2px solid #06110c',
                color: '#06110c',
                fontSize: 11,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <CloudUploadOutlined />
            </button>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: '#ffffff', fontWeight: 800, fontSize: isMobile ? 15 : 17, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentUser?.name || 'User'}
            </div>
            <div style={{ color: '#bccabb', fontSize: 12, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentUser?.email}
            </div>
            <div style={{ marginTop: 6, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <Tag
                color={currentUser?.role === 'admin' ? 'gold' : 'blue'}
                style={{ borderRadius: 10, fontWeight: 700, fontSize: 11 }}
              >
                {currentUser?.role === 'admin' ? '👑 SUPER ADMIN' : '👤 STANDARD USER'}
              </Tag>
              <Button
                type="link"
                size="small"
                icon={<CloudUploadOutlined />}
                onClick={() => setUploadModalOpen(true)}
                style={{ color: '#4ade80', padding: 0, fontWeight: 600, fontSize: 12, height: 'auto' }}
              >
                Change Photo
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs
          defaultActiveKey="profile"
          size={isMobile ? 'small' : 'middle'}
          style={{ marginTop: 4 }}
          items={[
            {
              key: 'profile',
              label: (
                <span style={{ fontWeight: 600, fontSize: 13 }}>
                  <UserOutlined /> Profile
                </span>
              ),
              children: (
                <Form form={form} layout="vertical" onFinish={handleUpdateProfile} style={{ marginTop: 12 }}>
                  <Form.Item
                    name="name"
                    label={<span style={{ color: '#dde5da', fontWeight: 600, fontSize: 13 }}>Magaca Buuxa</span>}
                    rules={[{ required: true, message: 'Fadlan geli magacaaga' }]}
                    style={{ marginBottom: 14 }}
                  >
                    <Input
                      prefix={<UserOutlined style={{ color: '#4ade80' }} />}
                      size="large"
                      style={{ borderRadius: 10 }}
                      placeholder="Full name..."
                    />
                  </Form.Item>

                  <Form.Item
                    name="email"
                    label={<span style={{ color: '#dde5da', fontWeight: 600, fontSize: 13 }}>Email (Account ID)</span>}
                    style={{ marginBottom: 16 }}
                  >
                    <Input
                      prefix={<MailOutlined style={{ color: '#bccabb' }} />}
                      size="large"
                      disabled
                      style={{ borderRadius: 10 }}
                    />
                  </Form.Item>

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
                      height: 48,
                    }}
                  >
                    Kaydi Profile Details
                  </Button>
                </Form>
              ),
            },
            {
              key: 'security',
              label: (
                <span style={{ fontWeight: 600, fontSize: 13 }}>
                  <KeyOutlined /> Password
                </span>
              ),
              children: (
                <Form form={passwordForm} layout="vertical" onFinish={handleUpdatePassword} style={{ marginTop: 12 }}>
                  <Form.Item
                    name="newPassword"
                    label={<span style={{ color: '#dde5da', fontWeight: 600, fontSize: 13 }}>Password Cusub</span>}
                    rules={[
                      { required: true, message: 'Fadlan geli password cusub' },
                      { min: 6, message: 'Ugu yaraan 6 xaraf' },
                    ]}
                    style={{ marginBottom: 14 }}
                  >
                    <Input.Password
                      prefix={<LockOutlined style={{ color: '#4ade80' }} />}
                      size="large"
                      placeholder="••••••••"
                      style={{ borderRadius: 10 }}
                    />
                  </Form.Item>

                  <Form.Item
                    name="confirmPassword"
                    label={<span style={{ color: '#dde5da', fontWeight: 600, fontSize: 13 }}>Xaqiiji Password-ka</span>}
                    rules={[{ required: true, message: 'Fadlan xaqiiji password-ka' }]}
                    style={{ marginBottom: 14 }}
                  >
                    <Input.Password
                      prefix={<LockOutlined style={{ color: '#4ade80' }} />}
                      size="large"
                      placeholder="••••••••"
                      style={{ borderRadius: 10 }}
                    />
                  </Form.Item>

                  <div
                    style={{
                      color: '#bccabb',
                      fontSize: 12,
                      marginBottom: 16,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      backgroundColor: 'rgba(74,222,128,0.07)',
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(74,222,128,0.15)',
                    }}
                  >
                    <CheckCircleOutlined style={{ color: '#4ade80', flexShrink: 0 }} />
                    <span>Bcrypt 256-bit encryption la isticmaaleynayaa</span>
                  </div>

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
                      height: 48,
                    }}
                  >
                    Badal Password-ka
                  </Button>
                </Form>
              ),
            },
          ]}
        />
      </Modal>

      <CloudinaryUploadModal
        visible={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        currentUser={currentUser}
        onUploadSuccess={handleAvatarSuccess}
      />
    </>
  );
};

export default ProfileSecurityModal;
