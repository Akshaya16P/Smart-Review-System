import axios from 'axios';

const resolveApiBaseUrl = () => {
  const rawBaseUrl = import.meta.env.VITE_API_URL?.trim();
  if (!rawBaseUrl) {
    return 'http://localhost:5000/api';
  }

  const normalizedBaseUrl = rawBaseUrl.replace(/\/$/, '');
  return normalizedBaseUrl.endsWith('/api') ? normalizedBaseUrl : `${normalizedBaseUrl}/api`;
};

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 30000,
  withCredentials: true,
});

// Request interceptor — attach auth token
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('auth-storage');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      const token = parsed?.state?.accessToken;
      config.headers = config.headers ?? {};
      if (token) config.headers.Authorization = `Bearer ${token}`;
      const batchId = parsed?.state?.activeBatchId;
      if (batchId) config.headers['x-batch-id'] = String(batchId);
    } catch { }
  }
  return config;
});

// Response interceptor — handle 401 with token refresh
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const requestUrl = String(original?.url || '');
    const isAuthEndpoint = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/refresh');

    if (error.response?.status === 401 && !original._retry && !isAuthEndpoint) {
      original._retry = true;
      try {
        const stored = localStorage.getItem('auth-storage');
        if (stored) {
          const parsed = JSON.parse(stored);
          const refreshToken = parsed?.state?.refreshToken;
          if (refreshToken) {
            const { data } = await api.post('/auth/refresh', { refreshToken });
            parsed.state.accessToken = data.data.accessToken;
            parsed.state.refreshToken = data.data.refreshToken ?? refreshToken;
            localStorage.setItem('auth-storage', JSON.stringify(parsed));
            original.headers = original.headers ?? {};
            original.headers.Authorization = `Bearer ${data.data.accessToken}`;
            return api(original);
          }
        }
      } catch {
        localStorage.removeItem('auth-storage');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
