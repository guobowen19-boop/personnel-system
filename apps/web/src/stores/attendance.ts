import { defineStore } from 'pinia';
import { ref } from 'vue';
import { attendanceApi } from '@/api/attendance';

export const useAttendanceStore = defineStore('attendance', () => {
  const todayStatus = ref<{ clockedIn: boolean; clockedOut: boolean; record: any } | null>(null);
  const records = ref<any[]>([]);
  const total = ref(0);
  const loading = ref(false);

  async function fetchMyToday() {
    todayStatus.value = await attendanceApi.getMyToday();
  }

  async function clockIn(location?: string) {
    const result = await attendanceApi.clockIn(location);
    await fetchMyToday();
    return result;
  }

  async function clockOut() {
    const result = await attendanceApi.clockOut();
    await fetchMyToday();
    return result;
  }

  async function fetchRecords(query: any) {
    loading.value = true;
    try {
      const res = await attendanceApi.list(query);
      records.value = res.data;
      total.value = res.total;
    } finally {
      loading.value = false;
    }
  }

  async function fetchPresence(departmentId?: string) {
    return attendanceApi.getPresence(departmentId);
  }

  return { todayStatus, records, total, loading, fetchMyToday, clockIn, clockOut, fetchRecords, fetchPresence };
});
