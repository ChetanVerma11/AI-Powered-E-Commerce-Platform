import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('shopmind_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('shopmind_token')) {
      // Only clear if the token itself failed validation on protected endpoints
      const url = error.config?.url || '';
      if (url.includes('/auth/me')) {
        localStorage.removeItem('shopmind_token');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
