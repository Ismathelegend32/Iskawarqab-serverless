import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '');



const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// User API Service
export const userService = {
  getAll: async (status = 'all') => {
    const response = await apiClient.get(`/users?status=${status}`);
    return response.data;
  },
  getById: async (id) => {
    const response = await apiClient.get(`/users/${id}`);
    return response.data;
  },
  create: async (userData) => {
    const response = await apiClient.post('/users', userData);
    return response.data;
  },
  login: async (email, password) => {
    const payload = typeof email === 'object' ? email : { email, password };
    const response = await apiClient.post('/users/login', payload);
    return response.data;
  },
  update: async (id, userData) => {
    const response = await apiClient.put(`/users/${id}`, userData);
    return response.data;
  },
  approve: async (id) => {
    const response = await apiClient.patch(`/users/${id}/approve`);
    return response.data;
  },
  softDelete: async (id) => {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
  },
  restore: async (id) => {
    const response = await apiClient.patch(`/users/${id}/restore`);
    return response.data;
  },
  permanentDelete: async (id) => {
    const response = await apiClient.delete(`/users/${id}/permanent`);
    return response.data;
  },
};

// Category API Service
export const categoryService = {
  getAll: async () => {
    const response = await apiClient.get('/catagory');
    return response.data?.data || response.data || [];
  },
  getByUserId: async (userId) => {
    const response = await apiClient.get('/catagory');
    const all = response.data?.data || response.data || [];
    return all.filter((c) => {
      const cUserId = typeof c.userId === 'object' ? c.userId?._id : c.userId;
      return String(cUserId) === String(userId);
    });
  },
  create: async (categoryData) => {
    const response = await apiClient.post('/catagory', categoryData);
    return response.data;
  },
  update: async (id, categoryData) => {
    const response = await apiClient.put(`/catagory/${id}`, categoryData);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/catagory/${id}`);
    return response.data;
  },
};

// Transaction API Service
export const transactionService = {
  getAll: async () => {
    const response = await apiClient.get('/transection');
    return response.data?.data || response.data || [];
  },
  getByUserId: async (userId) => {
    const response = await apiClient.get(`/transection?userId=${userId}`);
    return response.data?.data || response.data || [];
  },
  getStats: async () => {
    const response = await apiClient.get('/transection/stats');
    return response.data;
  },
  create: async (transactionData) => {
    const response = await apiClient.post('/transection', transactionData);
    return response.data;
  },
  update: async (id, transactionData) => {
    const response = await apiClient.put(`/transection/${id}`, transactionData);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/transection/${id}`);
    return response.data;
  },
};

// AI Agent API Service (Receipt OCR, Quick Text Input, Financial Advisory)
export const aiService = {
  parseReceipt: async (imageBase64, mimeType = 'image/jpeg') => {
    const response = await apiClient.post('/api/v1/ai/parse-receipt', {
      imageBase64,
      mimeType,
    });
    return response.data;
  },
  parseQuickText: async (text, model = null) => {
    const response = await apiClient.post('/api/v1/ai/quick-parse', { text, model });
    return response.data;
  },
  getFinancialAdvisory: async (spendingData, model = null) => {
    const response = await apiClient.post('/api/v1/ai/advisory', { spendingData, model });
    return response.data;
  },
  deepReasoning: async (prompt, model = null) => {
    const response = await apiClient.post('/api/v1/ai/deep-reasoning', { prompt, model });
    return response.data;
  },
};

export default apiClient;
