import { apiGet } from './client';

export const auditApi = {
  list: (query: any) => apiGet<any>('/audit', { params: query }),
};
