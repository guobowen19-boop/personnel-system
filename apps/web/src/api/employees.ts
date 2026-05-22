import { apiGet, apiPost, apiPut, apiPatch, apiDelete, apiUpload } from './client';

export const employeesApi = {
  list: (query: any) => apiGet<any>('/employees', { params: query }),
  getById: (id: string) => apiGet<any>(`/employees/${id}`),
  create: (data: any) => apiPost<any>('/employees', data),
  update: (id: string, data: any) => apiPut<any>(`/employees/${id}`, data),
  updateStatus: (id: string, status: string) =>
    apiPatch(`/employees/${id}/status`, { status }),
  remove: (id: string) => apiDelete(`/employees/${id}`),
  uploadPhoto: (employeeId: string, file: File) =>
    apiUpload(`/upload/photo/${employeeId}`, file),
};
