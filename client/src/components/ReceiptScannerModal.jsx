import React, { useState } from 'react';
import { Modal, Upload, Button, Tag, Spin, message, Card, Table, Input, InputNumber, Select } from 'antd';
import { CameraOutlined, CheckCircleFilled, ScanOutlined, EditOutlined } from '@ant-design/icons';
import { aiService, transactionService, categoryService } from '../services/api';

const { Option } = Select;

const ReceiptScannerModal = ({ visible, onClose, currentUser, categories = [], onTransactionAdded }) => {
  const [fileList, setFileList] = useState([]);
  const [imageBase64, setImageBase64] = useState(null);
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [saving, setSaving] = useState(false);

  // Editable fields state for the parsed receipt
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState(0);
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editDate, setEditDate] = useState('');

  const handleFileChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);
    if (newFileList.length > 0) {
      const file = newFileList[0].originFileObj || newFileList[0];
      if (file) {
        setMimeType(file.type || 'image/jpeg');
        const reader = new FileReader();
        reader.onload = (e) => setImageBase64(e.target.result);
        reader.readAsDataURL(file);
      }
    } else {
      setImageBase64(null);
      setParsedData(null);
    }
  };

  const handleScanReceipt = async () => {
    if (!imageBase64) {
      message.warning('Fadlan soo geli ama ka qaad sawirka risiidka');
      return;
    }
    setLoading(true);
    setParsedData(null);
    try {
      const base64DataOnly = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');
      const res = await aiService.parseReceipt(base64DataOnly, mimeType);
      if (res.success && res.data) {
        const data = res.data;
        setParsedData(data);

        // Populate editable form fields from AI extracted output
        setEditTitle(data.merchant || 'Restaurant Receipt');
        setEditAmount(data.totalAmount || data.amount || 0);

        // Category auto-match
        const parsedCat = (data.category || '').toLowerCase();
        let matched = categories.find(
          (c) => c.cat_name.toLowerCase().includes(parsedCat) || parsedCat.includes(c.cat_name.toLowerCase())
        );
        if (!matched) matched = categories.find((c) => c.type === 'expense') || categories[0];
        setEditCategoryId(matched?._id || '');

        setEditDate(data.date || new Date().toISOString().slice(0, 10));

        message.success(`Risiidkii si guul leh ayaa loo akhrriyay! Waad beddeli kartaa qiimaha ama xogta ka hor kaydinta.`);
      } else {
        message.error(res.message || 'Cillad ayaa dhacday');
      }
    } catch (err) {
      console.error('Receipt parse error:', err);
      message.error(err.response?.data?.message || 'Cillad ayaa ka dhacday AI OCR scanning-ka');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveParsedTransaction = async () => {
    if (!parsedData) return;
    setSaving(true);
    try {
      let finalCatId = editCategoryId;

      // If user selected no category, attempt fallback or create default
      if (!finalCatId) {
        let matched = categories.find((c) => c.type === 'expense') || categories[0];
        if (!matched) {
          const newCatRes = await categoryService.create({
            cat_name: editTitle || 'Receipt Purchase',
            amount: editAmount || 0,
            type: 'expense',
            userId: currentUser?._id,
          });
          matched = newCatRes.data || newCatRes;
        }
        finalCatId = matched._id || matched;
      }

      const payload = {
        amount: editAmount || 0,
        categoryId: finalCatId,
        userId: currentUser?._id,
      };

      await transactionService.create(payload);
      message.success(
        `Transaction-ka "${editTitle} — $${editAmount}" si guul leh ayaa loo kaydiyay!`
      );
      handleResetAndClose();
      if (onTransactionAdded) onTransactionAdded();
    } catch (err) {
      console.error('Error saving parsed receipt:', err);
      message.error('Cillad ayaa dhacday markii la kaydinayay transaction-ka risiidka');
    } finally {
      setSaving(false);
    }
  };

  const handleResetAndClose = () => {
    setFileList([]);
    setImageBase64(null);
    setParsedData(null);
    setEditTitle('');
    setEditAmount(0);
    setEditCategoryId('');
    setEditDate('');
    setLoading(false);
    onClose();
  };

  const itemColumns = [
    { title: 'Item Description', dataIndex: 'name', key: 'name', ellipsis: true },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      width: 90,
      render: (price) => <span style={{ fontWeight: 700, color: '#4ade80' }}>${price?.toFixed(2)}</span>,
    },
  ];

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, color: '#4ade80' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CameraOutlined style={{ fontSize: 20 }} />
            <span style={{ fontWeight: 800, fontSize: 'clamp(15px, 4vw, 18px)' }}>Scan Receipt (AI)</span>
          </div>
          <Tag color="blue" style={{ borderRadius: 10, margin: 0, fontWeight: 700, fontSize: 11 }}>
            AI OCR Vision
          </Tag>
        </div>
      }
      open={visible}
      onCancel={handleResetAndClose}
      footer={null}
      width={680}
      style={{ maxWidth: '95vw', top: 20, paddingBottom: 20 }}
      styles={{ body: { maxHeight: '82vh', overflowY: 'auto', padding: '12px 8px' } }}
      destroyOnHidden
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8 }}>
        {/* ── Step 1 & 2: Upload + Scan Dropzone ── */}
        <Card
          style={{
            borderRadius: 16,
            border: '2px dashed #234532',
            textAlign: 'center',
            background: '#06110c',
          }}
          styles={{ body: { padding: '16px 12px' } }}
        >
          <Upload
            listType="picture-card"
            fileList={fileList}
            onChange={handleFileChange}
            beforeUpload={() => false}
            maxCount={1}
            accept="image/*"
            showUploadList={{ showRemoveIcon: true }}
            style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
          >
            {fileList.length === 0 && (
              <div style={{ color: '#bccabb', padding: '16px 8px', width: '100%' }}>
                <CameraOutlined style={{ fontSize: 36, color: '#4ade80' }} />
                <div style={{ marginTop: 10, fontWeight: 700, color: '#dde5da', fontSize: 14 }}>
                  Ka qaad Sawir / Dooro Risiidka
                </div>
                <div style={{ fontSize: 12, color: '#869486', marginTop: 4 }}>
                  Taabo si aad Camera ama Gallery uga doorato
                </div>
                <Tag color="success" style={{ marginTop: 8, borderRadius: 8, fontSize: 10 }}>
                  JPEG · PNG · WEBP
                </Tag>
              </div>
            )}
          </Upload>

          {imageBase64 && !parsedData && (
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Button
                type="primary"
                icon={<ScanOutlined />}
                loading={loading}
                onClick={handleScanReceipt}
                size="large"
                block
                style={{
                  height: 48,
                  borderRadius: 12,
                  backgroundColor: '#4ade80',
                  color: '#06110c',
                  fontWeight: 800,
                  fontSize: 15,
                  boxShadow: '0 0 20px rgba(74,222,128,0.35)',
                }}
              >
                {loading ? 'AI OCR Vision Scanning...' : '🔍 Scan & Extract Risiidka'}
              </Button>
            </div>
          )}
        </Card>

        {/* ── Step 3: Editable Auto-fill Form Preview ── */}
        {parsedData && (
          <Card
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#ffffff', fontSize: 14 }}>
                  <CheckCircleFilled style={{ color: '#4ade80' }} />
                  <span style={{ fontWeight: 800 }}>Auto-fill Transaction</span>
                </div>
                <Tag color="success" style={{ fontWeight: 800, borderRadius: 10, margin: 0, fontSize: 11 }}>
                  <EditOutlined /> Edit & Verify
                </Tag>
              </div>
            }
            style={{ borderRadius: 16, border: '1px solid rgba(74,222,128,0.3)', background: 'rgba(14,21,15,0.95)' }}
            styles={{ body: { padding: '14px 12px' } }}
          >
            <div style={{ color: '#bccabb', fontSize: 12, marginBottom: 12 }}>
              ✏️ <em>Xogta AI-gu soo saaray waad sixi kartaa intaadan kaydin:</em>
            </div>

            {/* Editable Fields Responsive Grid (1 col on mobile, 2 cols on tablet/desktop) */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 12,
                marginBottom: 14,
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, marginBottom: 4 }}>
                  TITLE / MERCHANT
                </div>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  size="large"
                  placeholder="Magaca ganacsiga / meesha"
                  style={{
                    borderRadius: 10,
                    backgroundColor: '#06110c',
                    borderColor: '#234532',
                    color: '#ffffff',
                    fontWeight: 700,
                  }}
                />
              </div>

              <div>
                <div style={{ fontSize: 11, color: '#4ade80', fontWeight: 700, marginBottom: 4 }}>
                  AMOUNT ($) — EDITABLE
                </div>
                <InputNumber
                  value={editAmount}
                  onChange={(val) => setEditAmount(val || 0)}
                  size="large"
                  prefix="$"
                  min={0}
                  step={0.5}
                  style={{
                    width: '100%',
                    borderRadius: 10,
                    backgroundColor: '#06110c',
                    borderColor: '#4ade80',
                    color: '#4ade80',
                    fontWeight: 900,
                    fontSize: 18,
                  }}
                />
              </div>

              <div>
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, marginBottom: 4 }}>
                  CATEGORY
                </div>
                <Select
                  value={editCategoryId}
                  onChange={(val) => setEditCategoryId(val)}
                  size="large"
                  style={{ width: '100%' }}
                >
                  {categories.map((c) => (
                    <Option key={c._id} value={c._id}>
                      {c.cat_name} ({c.type})
                    </Option>
                  ))}
                </Select>
              </div>

              <div>
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, marginBottom: 4 }}>
                  DATE
                </div>
                <Input
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  size="large"
                  placeholder="YYYY-MM-DD"
                  style={{
                    borderRadius: 10,
                    backgroundColor: '#06110c',
                    borderColor: '#234532',
                    color: '#dde5da',
                    fontWeight: 600,
                  }}
                />
              </div>
            </div>

            {/* Extracted Items Breakdown Table with horizontal scrolling on mobile */}
            {parsedData.items && parsedData.items.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, marginBottom: 6 }}>
                  EXTRACTED RECEIPT LINE ITEMS:
                </div>
                <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                  <Table
                    dataSource={parsedData.items}
                    columns={itemColumns}
                    rowKey={(row, i) => `${row.name}-${i}`}
                    pagination={false}
                    size="small"
                    style={{ minWidth: 260 }}
                  />
                </div>
              </div>
            )}

            {/* Save Transaction Bar (Mobile responsive buttons) */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
                gap: 10,
                marginTop: 14,
              }}
            >
              <Button
                onClick={() => setParsedData(null)}
                size="large"
                style={{
                  flex: '1 1 100px',
                  borderRadius: 10,
                  borderColor: '#234532',
                  color: '#bccabb',
                  height: 44,
                }}
              >
                Rescan
              </Button>
              <Button
                type="primary"
                size="large"
                loading={saving}
                onClick={handleSaveParsedTransaction}
                icon={<CheckCircleFilled />}
                style={{
                  flex: '2 1 180px',
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: '#4ade80',
                  color: '#06110c',
                  fontWeight: 800,
                  fontSize: 14,
                  boxShadow: '0 0 16px rgba(74,222,128,0.35)',
                }}
              >
                Save Transaction ✓
              </Button>
            </div>
          </Card>
        )}
      </div>
    </Modal>
  );
};

export default ReceiptScannerModal;
