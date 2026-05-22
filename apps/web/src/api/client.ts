import axios from 'axios';
import type { AxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth';

const client = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// Attach token to requests
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto refresh on 401
client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const authStore = useAuthStore();
      const ok = await authStore.tryRefreshAccessToken();
      if (ok) {
        original.headers.Authorization = `Bearer ${authStore.accessToken}`;
        return client(original);
      }
      authStore.logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export function apiGet<T = any>(url: string, config?: AxiosRequestConfig) {
  return client.get<T>(url, config).then((r) => r.data);
}

export function apiPost<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
  return client.post<T>(url, data, config).then((r) => r.data);
}

export function apiPut<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
  return client.put<T>(url, data, config).then((r) => r.data);
}

export function apiPatch<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
  return client.patch<T>(url, data, config).then((r) => r.data);
}

export function apiDelete<T = any>(url: string, config?: AxiosRequestConfig) {
  return client.delete<T>(url, config).then((r) => r.data);
}

export function apiUpload(url: string, file: File, fieldName = 'file') {
  const formData = new FormData();
  formData.append(fieldName, file);
  return client.post(url, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data);
}
