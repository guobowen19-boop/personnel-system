import { defineStore } from 'pinia';
import { ref } from 'vue';
import { employeesApi } from '@/api/employees';
import type { EmployeeQuery } from '@personnel/shared';

export const useEmployeeStore = defineStore('employee', () => {
  const list = ref<any[]>([]);
  const total = ref(0);
  const loading = ref(false);

  async function fetchList(query: Partial<EmployeeQuery>) {
    loading.value = true;
    try {
      const res = await employeesApi.list(query);
      list.value = res.data;
      total.value = res.total;
    } finally {
      loading.value = false;
    }
  }

  async function getById(id: string) {
    return employeesApi.getById(id);
  }

  async function create(data: any) {
    return employeesApi.create(data);
  }

  async function update(id: string, data: any) {
    return employeesApi.update(id, data);
  }

  async function remove(id: string) {
    return employeesApi.remove(id);
  }

  async function uploadPhoto(employeeId: string, file: File) {
    return employeesApi.uploadPhoto(employeeId, file);
  }

  return { list, total, loading, fetchList, getById, create, update, remove, uploadPhoto };
});
