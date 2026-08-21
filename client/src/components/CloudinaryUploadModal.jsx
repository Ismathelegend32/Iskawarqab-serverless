import React, { useState } from 'react';
import { Modal, Upload, Button, message, Avatar, Typography } from 'antd';
import { UploadOutlined, UserOutlined, CloudUploadOutlined } from '@ant-design/icons';
import { uploadToCloudinary } from '../services/cloudinary';

const { Text } = Typography;

const CloudinaryUploadModal = ({ visible, onClose, onUploadSuccess, currentUser }) => {
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  const handleUpload = async () => {
    if (fileList.length === 0) {
      message.warning('Fadlan dooro sawir profile (Select photo)');
      return;
    }

    setUploading(true);
    try {
      const file = fileList[0].originFileObj || fileList[0];
      const imageUrl = await uploadToCloudinary(file);
      message.success('Sawirka si guul leh ayaa loo upload-garaye Cloudinary CDN!');
      if (onUploadSuccess) {
        await onUploadSuccess(imageUrl);
      }
      setFileList([]);
      setPreviewUrl('');
      onClose();
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      message.error('Cillad ayaa ka dhacday upload-ka sawirka');
    } finally {
      setUploading(false);
    }
  };

  const props = {
    onRemove: () => {
      setFileList([]);
      setPreviewUrl('');
    },
    beforeUpload: (file) => {
      const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp';
      if (!isJpgOrPng) {
        message.error('Fadlan kaliya dooro JPG/PNG/WEBP sawiro ah!');
        return false;
      }
      const isLt5M = file.size / 1024 / 1024 < 5;
      if (!isLt5M) {
        message.error('Sawirku waa inuu ka yaraadaa 5MB!');
        return false;
      }

      const localUrl = URL.createObjectURL(file);
      setPreviewUrl(localUrl);
      setFileList([file]);
      return false;
    },
    fileList,
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ade80' }}>
          <CloudUploadOutlined style={{ fontSize: 20 }} />
          <span>Cloudinary Profile Picture Upload</span>
        </div>
      }
      open={visible}
      onCancel={() => {
        setFileList([]);
        setPreviewUrl('');
        onClose();
      }}
      footer={[
        <Button key="back" onClick={onClose} style={{ borderRadius: 10 }}>
          Kansal
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={uploading}
          onClick={handleUpload}
          style={{ borderRadius: 10, background: '#4ade80', color: '#06110c', fontWeight: 700 }}
        >
          {uploading ? 'Uploader-garaynayaa...' : 'Upload-garay CDN & Kaydi'}
        </Button>,
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '16px 0' }}>
        <Avatar
          size={100}
          src={previewUrl || currentUser?.avatarUrl}
          icon={<UserOutlined />}
          style={{ border: '2px solid #4ade80', boxShadow: '0 0 20px rgba(74, 222, 128, 0.3)' }}
        />
        <Text type="secondary" style={{ textAlign: 'center', fontSize: 13, color: '#bccabb' }}>
          Sawirka profilkaaga waxaa lagu kaydin doonaa Cloudinary CDN (`duzuguldp`) iyo MongoDB database-ka abid!
        </Text>

        <Upload {...props} maxCount={1} showUploadList={false}>
          <Button icon={<UploadOutlined />} style={{ borderRadius: 10, borderColor: '#234532', color: '#4ade80' }}>
            Dooro Sawir Profile (Select Photo)
          </Button>
        </Upload>
      </div>
    </Modal>
  );
};

export default CloudinaryUploadModal;
