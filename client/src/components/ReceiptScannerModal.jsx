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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#4ade80' }}>
          <CameraOutlined style={{ fontSize: 22 }} />
          <span style={{ fontWeight: 800, fontSize: 18 }}>Scan Receipt (AI)</span>
          <Tag color="blue" style={{ borderRadius: 10, marginLeft: 8, fontWeight: 700 }}>
            Gemma 4 / Nemotron 3 Nano Omni
          </Tag>
        </div>
      }
      open={visible}
      onCancel={handleResetAndClose}
      footer={null}
      width={700}
      destroyOnHidden
    >
      <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* ── Step 1 & 2: Upload + Scan ── */}
        <Card
          style={{
            borderRadius: 18,
            border: '2px dashed #234532',
            textAlign: 'center',
            background: '#06110c',
          }}
        >
          <Upload
            listType="picture-card"
            fileList={fileList}
            onChange={handleFileChange}
            beforeUpload={() => false}
            maxCount={1}
            accept="image/*"
            showUploadList={{ showRemoveIcon: true }}
          >
            {fileList.length === 0 && (
              <div style={{ color: '#bccabb', padding: 12 }}>
                <CameraOutlined style={{ fontSize: 32, color: '#4ade80' }} />
                <div style={{ marginTop: 8, fontWeight: 700, color: '#dde5da' }}>
                  Click / Drag — Dooro Risiidka
                </div>
                <span style={{ fontSize: 11, color: '#869486' }}>JPEG · PNG · WEBP</span>
              </div>
            )}
          </Upload>

          {imageBase64 && !parsedData && (
            <div style={{ marginTop: 14 }}>
              <Button
                type="primary"
                icon={<ScanOutlined />}
                loading={loading}
                onClick={handleScanReceipt}
                size="large"
                style={{
                  borderRadius: 12,
                  backgroundColor: '#4ade80',
                  color: '#06110c',
                  fontWeight: 800,
                  boxShadow: '0 0 20px rgba(74,222,128,0.3)',
                }}
              >
                {loading ? 'AI OCR Scanning...' : 'Scan & Extract Receipt Info'}
              </Button>
            </div>
          )}
        </Card>

        {/* ── Step 3: Editable Auto-fill Form Preview ── */}
        {parsedData && (
          <Card
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffffff' }}>
                  <CheckCircleFilled style={{ color: '#4ade80' }} />
                  <span style={{ fontWeight: 800 }}>Auto-fill — Editable Transaction</span>
                </div>
                <Tag color="success" style={{ fontWeight: 800, borderRadius: 10 }}>
                  <EditOutlined /> Edit & Verify
                </Tag>
              </div>
            }
            style={{ borderRadius: 18, border: '1px solid rgba(74,222,128,0.3)', background: 'rgba(14,21,15,0.95)' }}
          >
            <div style={{ color: '#bccabb', fontSize: 12, marginBottom: 14 }}>
              ✏️ <em>Waad beddeli kartaa qiimaha ama magaca risiidka ka hor kaydinta:</em>
            </div>

            {/* Editable Fields Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, marginBottom: 4 }}>TITLE / MERCHANT</div>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  size="large"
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
                <div style={{ fontSize: 11, color: '#4ade80', fontWeight: 700, marginBottom: 4 }}>AMOUNT ($) — EDITABLE</div>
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
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, marginBottom: 4 }}>CATEGORY</div>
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
                <div style={{ fontSize: 11, color: '#bccabb', fontWeight: 700, marginBottom: 4 }}>DATE</div>
                <Input
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  size="large"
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

            {/* Extracted Items Breakdown Table */}
            {parsedData.items && parsedData.items.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: '#bccabb', fontWeight: 700, marginBottom: 6 }}>
                  EXTRACTED RECEIPT LINE ITEMS:
                </div>
                <Table
                  dataSource={parsedData.items}
                  columns={itemColumns}
                  rowKey={(row, i) => `${row.name}-${i}`}
                  pagination={false}
                  size="small"
                />
              </div>
            )}

            {/* Save Transaction Bar */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
              <Button
                onClick={() => setParsedData(null)}
                style={{ borderRadius: 10, borderColor: '#234532', color: '#bccabb' }}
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
                  borderRadius: 12,
                  backgroundColor: '#4ade80',
                  color: '#06110c',
                  fontWeight: 800,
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
