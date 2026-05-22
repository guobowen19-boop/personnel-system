import { apiGet, apiPost, apiPut, apiDelete } from './client';

export const departmentsApi = {
  list: () => apiGet<any[]>('/departments'),
  tree: () => apiGet<any[]>('/departments/tree'),
  getById: (id: string) => apiGet<any>(`/departments/${id}`),
  create: (data: any) => apiPost<any>('/departments', data),
  update: (id: string, data: any) => apiPut<any>(`/departments/${id}`, data),
  remove: (id: string) => apiDelete(`/departments/${id}`),
};
