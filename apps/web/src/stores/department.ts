import { defineStore } from 'pinia';
import { ref } from 'vue';
import { departmentsApi } from '@/api/departments';

export const useDepartmentStore = defineStore('department', () => {
  const list = ref<any[]>([]);
  const tree = ref<any[]>([]);

  async function fetchAll() {
    list.value = await departmentsApi.list();
  }

  async function fetchTree() {
    tree.value = await departmentsApi.tree();
  }

  async function create(data: any) {
    return departmentsApi.create(data);
  }

  async function update(id: string, data: any) {
    return departmentsApi.update(id, data);
  }

  async function remove(id: string) {
    return departmentsApi.remove(id);
  }

  return { list, tree, fetchAll, fetchTree, create, update, remove };
});
