import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
};

// User APIs
export const userAPI = {
  getProfile: (userId) => api.get(`/users/${userId}`),
  updateProfile: (data) => api.put('/users/profile', data),
  updateWallet: (data) => api.put('/users/wallet', data),
  searchUsers: (params) => api.get('/users/search/all', { params }),
  connect: (userId) => api.post(`/users/connections/${userId}`),
  disconnect: (userId) => api.delete(`/users/connections/${userId}`),
  getConnections: () => api.get('/users/connections/list'),
  getSuggestedConnections: () => api.get('/users/suggestions/connections'),
  getProfileStats: () => api.get('/users/stats/profile'),
  trackProfileView: (userId) => api.post(`/users/profile/${userId}/view`),
  uploadResume: (data) => api.post('/users/resume/upload', data),
  uploadResumePDF: (formData) => api.post('/users/resume/upload-pdf', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  generateBio: () => api.post('/users/resume/generate-bio'),
  parseResume: (data) => api.post('/users/resume/parse', data),
  autoFillProfile: (data) => api.post('/users/profile/autofill', data),
};

// Job APIs
export const jobAPI = {
  createJob: (data) => api.post('/jobs', data),
  getAllJobs: (params) => api.get('/jobs', { params }),
  getJob: (jobId) => api.get(`/jobs/${jobId}`),
  applyForJob: (jobId, data) => api.post(`/jobs/${jobId}/apply`, data),
  saveJob: (jobId) => api.post(`/jobs/${jobId}/save`),
  getPostedJobs: () => api.get('/jobs/user/posted'),
  getSavedJobs: () => api.get('/jobs/user/saved'),
  updateJob: (jobId, data) => api.put(`/jobs/${jobId}`, data),
  closeJob: (jobId) => api.put(`/jobs/${jobId}/close`),
  deleteJob: (jobId) => api.delete(`/jobs/${jobId}`),
  getReceivedApplications: () => api.get('/jobs/applications/received'),
  updateApplicationStatus: (jobId, applicantId, status) => 
    api.put(`/jobs/applications/${jobId}/${applicantId}/status`, { status }),
};

// Post APIs
export const postAPI = {
  createPost: (data) => api.post('/posts', data),
  getFeed: (params) => api.get('/posts/feed', { params }),
  getPost: (postId) => api.get(`/posts/${postId}`),
  getUserPosts: (userId) => api.get(`/posts/user/${userId}`),
  likePost: (postId) => api.post(`/posts/${postId}/like`),
  commentPost: (postId, data) => api.post(`/posts/${postId}/comment`, data),
  updatePost: (postId, data) => api.put(`/posts/${postId}`, data),
  deletePost: (postId) => api.delete(`/posts/${postId}`),
};

// AI APIs
export const aiAPI = {
  extractSkills: (data) => api.post('/ai/extract-skills', data),
  getJobMatch: (data) => api.post('/ai/job-match', data),
  getRecommendedJobs: () => api.get('/ai/recommended-jobs'),
  getSuggestions: () => api.get('/ai/suggestions'),
  enhanceJobDescription: (data) => api.post('/ai/enhance-job-description', data),
  generateCoverLetter: (data) => api.post('/ai/generate-cover-letter', data),
};

// Payment APIs
export const paymentAPI = {
  verifyEthPayment: (data) => api.post('/payments/verify-eth', data),
  verifySolPayment: (data) => api.post('/payments/verify-sol', data),
  getPaymentHistory: () => api.get('/payments/history'),
  getFees: () => api.get('/payments/fees'),
  purchasePremium: (data) => api.post('/payments/premium-subscription', data),
};

// Message APIs
export const messageAPI = {
  getConversations: () => api.get('/messages/conversations'),
  getConversation: (userId) => api.get(`/messages/conversation/${userId}`),
  sendMessage: (data) => api.post('/messages/send', data),
  markAsRead: (messageId) => api.put(`/messages/${messageId}/read`),
  deleteMessage: (messageId) => api.delete(`/messages/${messageId}`),
  getUnreadCount: () => api.get('/messages/unread/count'),
};

// Notification APIs
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread/count'),
  markAsRead: (notificationId) => api.put(`/notifications/${notificationId}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  deleteNotification: (notificationId) => api.delete(`/notifications/${notificationId}`),
};

export default api;
