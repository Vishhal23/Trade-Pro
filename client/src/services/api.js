// ===========================================
// Trade Pro - Axios API Configuration
// ===========================================
// Centralized API client with JWT interceptor

import axios from 'axios';

// Create axios instance with base URL
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor - automatically attaches JWT token
 * to every outgoing request if user is logged in
 */
API.interceptors.request.use(
  (config) => {
    const userInfo = localStorage.getItem('tradepro_user');
    if (userInfo) {
      const { token } = JSON.parse(userInfo);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - handle 401 (unauthorized) globally
 * If token is expired/invalid, redirect to login
 */
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid - clear storage and redirect
      localStorage.removeItem('tradepro_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ===========================================
// API Service Functions
// ===========================================

// ---- Auth APIs ----
export const loginUser = (data) => API.post('/auth/login', data);
export const registerUser = (data) => API.post('/auth/register', data);
export const getProfile = () => API.get('/auth/me');

// ---- Stock APIs ----
export const getAllStocks = () => API.get('/stocks');
export const getStockById = (id) => API.get(`/stocks/${id}`);

// ---- Trade APIs ----
export const buyStock = (data) => API.post('/trade/buy', data);
export const sellStock = (data) => API.post('/trade/sell', data);
export const getPortfolio = () => API.get('/trade/portfolio');
export const getTransactions = () => API.get('/trade/transactions');

// ---- Admin APIs ----
export const createStock = (data) => API.post('/stocks', data);
export const updateStock = (id, data) => API.put(`/stocks/${id}`, data);
export const deleteStock = (id) => API.delete(`/stocks/${id}`);
export const getAllUsers = () => API.get('/admin/users');
export const getAllTransactions = () => API.get('/admin/transactions');
export const getAdminStats = () => API.get('/admin/stats');

export default API;
