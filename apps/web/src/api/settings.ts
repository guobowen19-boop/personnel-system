import { apiGet, apiPut, apiUpload } from './client';

export const settingsApi = {
  getAll: () => apiGet<Record<string, string>>('/settings'),
  updateAll: (data: Record<string, string>) => apiPut('/settings', data),
  uploadPhoto: (file: File) => apiUpload('/settings/upload-photo', file),
};
