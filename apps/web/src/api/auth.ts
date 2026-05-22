import { apiGet, apiPost } from './client';

export const authApi = {
  login: (username: string, password: string) =>
    apiPost<any>('/auth/login', { username, password }).then((r) => r.data),

  register: (data: { username: string; password: string; name: string }) =>
    apiPost('/auth/register', data).then((r) => r.data),

  refresh: (refreshToken: string) =>
    apiPost<any>('/auth/refresh', { refreshToken }).then((r) => r.data),

  logout: (refreshToken: string) =>
    apiPost('/auth/logout', { refreshToken }),

  me: () =>
    apiPost<any>('/auth/me').then((r) => r),
};
