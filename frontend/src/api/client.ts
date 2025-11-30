import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const raw = localStorage.getItem('complaint-auth');
  if (raw) {
    try {
      const { token } = JSON.parse(raw) as { token: string };
      if (token && token.trim()) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      // Invalid JSON, ignore
    }
  }
  return config;
});

// Response interceptor to handle 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear invalid auth data
      localStorage.removeItem('complaint-auth');
      // Don't throw error for unauthenticated requests
      // Let the component handle it gracefully
    }
    return Promise.reject(error);
  }
);
