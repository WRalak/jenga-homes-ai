import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Handle specific error codes
      switch (error.response.status) {
        case 401:
          // Token expired or invalid
          localStorage.removeItem('token');
          window.location.href = '/login';
          break;
        case 403:
          // Access denied
          console.error('Access denied:', error.response.data.message);
          break;
        case 404:
          // Resource not found
          console.error('Resource not found:', error.response.data.message);
          break;
        case 500:
          // Server error
          console.error('Server error:', error.response.data.message);
          break;
        default:
          console.error('API Error:', error.response.data.message);
      }
    } else if (error.request) {
      // Network error
      console.error('Network error:', error.message);
    } else {
      // Request setup error
      console.error('Request error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateDetails: (userData) => api.put('/auth/updatedetails', userData),
  updatePassword: (passwordData) => api.put('/auth/updatepassword', passwordData),
  forgotPassword: (email) => api.post('/auth/forgotpassword', { email }),
  resetPassword: (token, password) => api.put(`/auth/resetpassword/${token}`, { password }),
  uploadPhoto: (formData) => api.post('/auth/uploadphoto', formData),
};

// Property API
export const propertyAPI = {
  getProperties: (params) => api.get('/properties', { params }),
  getProperty: (id) => api.get(`/properties/${id}`),
  createProperty: (propertyData) => api.post('/properties', propertyData),
  updateProperty: (id, propertyData) => api.put(`/properties/${id}`, propertyData),
  deleteProperty: (id) => api.delete(`/properties/${id}`),
  getMyProperties: () => api.get('/properties/my-properties'),
  getPropertyStats: () => api.get('/properties/my/stats'),
  getSimilarProperties: (id) => api.get(`/properties/${id}/similar`),
  toggleFeatured: (id) => api.put(`/properties/${id}/featured`),
  contactOwner: (id, message) => api.post(`/properties/${id}/contact`, { message }),
  saveProperty: (id) => api.post(`/properties/${id}/save`),
  unsaveProperty: (id) => api.delete(`/properties/${id}/save`),
  reportProperty: (id, reason) => api.post(`/properties/${id}/report`, { reason }),
};

// Agent API
export const agentAPI = {
  getAgents: (params) => api.get('/agents', { params }),
  getAgent: (id) => api.get(`/agents/${id}`),
  getAgentProperties: (id, params) => api.get(`/agents/${id}/properties`, { params }),
  getAgentReviews: (id, params) => api.get(`/agents/${id}/reviews`, { params }),
  createAgent: (agentData) => api.post('/agents', agentData),
  updateAgent: (id, agentData) => api.put(`/agents/${id}`, agentData),
  deleteAgent: (id) => api.delete(`/agents/${id}`),
  getAgentDashboard: (id) => api.get(`/agents/${id}/dashboard`),
  submitVerification: (id, formData) => api.post(`/agents/${id}/verify`, formData),
  contactAgent: (id, message) => api.post(`/agents/${id}/contact`, { message }),
};

// Subscription API
export const subscriptionAPI = {
  getPlans: () => api.get('/subscriptions/plans'),
  getMySubscription: () => api.get('/subscriptions/my-subscription'),
  createSubscription: (subscriptionData) => api.post('/subscriptions/subscribe', subscriptionData),
  updateSubscription: (subscriptionData) => api.put('/subscriptions/update', subscriptionData),
  cancelSubscription: (reason) => api.post('/subscriptions/cancel', { reason }),
  getPaymentMethods: () => api.get('/subscriptions/payment-methods'),
  createPaymentIntent: (paymentData) => api.post('/subscriptions/create-payment-intent', paymentData),
  getInvoices: () => api.get('/subscriptions/invoices'),
  downloadInvoice: (invoiceId) => api.get(`/subscriptions/invoices/${invoiceId}/download`, { responseType: 'blob' }),
};

// AI API
export const aiAPI = {
  translate: (text, targetLanguage) => api.post('/ai/translate', { text, targetLanguage }),
  fraudDetection: (listingData) => api.post('/ai/fraud-detection', listingData),
  optimizeContent: (contentData) => api.post('/ai/optimize', contentData),
  generateDescription: (propertyData) => api.post('/ai/generate-description', propertyData),
  sentimentAnalysis: (reviews) => api.post('/ai/sentiment-analysis', { reviews }),
  getLegalInfo: (country) => api.get(`/ai/legal/${country}`),
  pricingRecommendation: (propertyData) => api.post('/ai/pricing-recommendation', propertyData),
};

// Admin API
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/stats'),
  getPendingApprovals: () => api.get('/admin/pending-approvals'),
  approveProperty: (id, status, reason) => api.put(`/admin/properties/${id}/approve`, { status, rejectionReason: reason }),
  verifyAgent: (id, verified, reason) => api.put(`/admin/agents/${id}/verify`, { verified, rejectionReason: reason }),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, isActive, reason) => api.put(`/admin/users/${id}/status`, { isActive, suspensionReason: reason }),
  getFraudAlerts: (params) => api.get('/admin/fraud-alerts', { params }),
  updateAlertStatus: (id, status, notes) => api.post(`/admin/fraud-alerts/${id}/status`, { status, notes }),
  getTransactions: (params) => api.get('/admin/transactions', { params }),
  getReports: (type, params) => api.get(`/admin/reports/${type}`, { params }),
};

// Review API
export const reviewAPI = {
  getReviews: (params) => api.get('/reviews', { params }),
  createReview: (reviewData) => api.post('/reviews', reviewData),
  updateReview: (id, reviewData) => api.put(`/reviews/${id}`, reviewData),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
  reportReview: (id, reason) => api.post(`/reviews/${id}/report`, { reason }),
  helpfulReview: (id) => api.post(`/reviews/${id}/helpful`),
  getMyReviews: () => api.get('/reviews/my'),
};

// Transaction API
export const transactionAPI = {
  getTransactions: (params) => api.get('/transactions', { params }),
  getTransaction: (id) => api.get(`/transactions/${id}`),
  createTransaction: (transactionData) => api.post('/transactions', transactionData),
  verifyPayment: (reference) => api.post(`/transactions/${reference}/verify`),
  getReceipt: (id) => api.get(`/transactions/${id}/receipt`),
};

// File Upload API
export const uploadAPI = {
  uploadImage: (formData) => {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
    return api.post('/upload/image', formData, config);
  },
  uploadDocument: (formData) => {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
    return api.post('/upload/document', formData, config);
  },
  deleteImage: (publicId) => api.delete(`/upload/image/${publicId}`),
};

// Analytics API
export const analyticsAPI = {
  trackView: (propertyId) => api.post(`/analytics/view/${propertyId}`),
  trackContact: (propertyId) => api.post(`/analytics/contact/${propertyId}`),
  trackSearch: (searchData) => api.post('/analytics/search', searchData),
  getUserAnalytics: () => api.get('/analytics/user'),
  getPropertyAnalytics: (propertyId) => api.get(`/analytics/property/${propertyId}`),
};

// Notification API
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
  getUnreadCount: () => api.get('/notifications/unread/count'),
  updatePreferences: (preferences) => api.put('/notifications/preferences', preferences),
};

// Message API
export const messageAPI = {
  getConversations: () => api.get('/messages/conversations'),
  getMessages: (userId) => api.get(`/messages/${userId}`),
  sendMessage: (userId, message) => api.post(`/messages/${userId}`, { message }),
  deleteConversation: (userId) => api.delete(`/messages/${userId}`),
  markAsRead: (userId) => api.put(`/messages/${userId}/read`),
};

// Utility functions
export const handleApiError = (error) => {
  const message = error.response?.data?.message || error.message || 'An error occurred';
  return { success: false, message };
};

export const formatCurrency = (amount, currency = 'KES') => {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default api;