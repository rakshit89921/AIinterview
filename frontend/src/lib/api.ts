import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120000, // 2 minutes for AI operations
});

// Request interceptor - attach JWT token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('interviewai_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('interviewai_token');
        localStorage.removeItem('interviewai_user');
        // Only redirect if not already on auth page
        if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/signup')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ============================================================
// API Functions
// ============================================================

// Auth
export const authAPI = {
  signup: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/signup', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Interviews
export const interviewAPI = {
  create: (data: { role: string; difficulty: string; mode?: string; company?: string }) =>
    api.post('/interviews', data),
  createCustom: (data: { role: string; difficulty: string; questions: Array<{ question: string; category: string }> }) =>
    api.post('/interviews/custom', data),
  getAll: () => api.get('/interviews'),
  getById: (id: string) => api.get(`/interviews/${id}`),
  saveAnswer: (sessionId: string, data: { questionId: string; content: string }) =>
    api.post(`/interviews/${sessionId}/answers`, data),
  evaluate: (sessionId: string) => api.post(`/interviews/${sessionId}/evaluate`),
  getAnalytics: () => api.get('/interviews/analytics'),
};

// Resume
export const resumeAPI = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
