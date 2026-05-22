import { apiGet, apiPost, apiPut } from './client';

export const usersApi = {
  list: (page?: number, pageSize?: number) =>
    apiGet<any>('/users', { params: { page, pageSize } }),
  getById: (id: string) => apiGet<any>(`/users/${id}`),
  create: (data: { username: string; password: string; role: string; name?: string }) =>
    apiPost<any>('/users', data),
  updateRole: (id: string, role: string) =>
    apiPut<any>(`/users/${id}/role`, { role }),
  linkEmployee: (id: string, employeeId: string) =>
    apiPut<any>(`/users/${id}/link-employee`, { employeeId }),
  resetPassword: (id: string, password: string) =>
    apiPut<any>(`/users/${id}/reset-password`, { password }),
};
