import { apiGet, apiPost } from './client';

export const attendanceApi = {
  list: (query: any) => apiGet<any>('/attendance', { params: query }),
  getMyToday: () => apiGet<any>('/attendance/my-today'),
  clockIn: (location?: string) => apiPost<any>('/attendance/clock-in', { location }),
  clockOut: () => apiPost<any>('/attendance/clock-out'),
  getPresence: (departmentId?: string) =>
    apiGet<any[]>('/attendance/presence', { params: departmentId ? { departmentId } : {} }),
};
