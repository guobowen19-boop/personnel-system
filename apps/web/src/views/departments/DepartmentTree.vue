<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useDepartmentStore } from '@/stores/department';
import { ElMessage, ElMessageBox } from 'element-plus';

const departmentStore = useDepartmentStore();

const dialogVisible = ref(false);
const isEdit = ref(false);
const editId = ref('');
const form = ref({ name: '', parentId: '' as string | undefined });

onMounted(() => {
  departmentStore.fetchTree();
});

function handleAdd(parentId?: string) {
  isEdit.value = false;
  editId.value = '';
  form.value = { name: '', parentId };
  dialogVisible.value = true;
}

function handleEdit(node: any) {
  isEdit.value = true;
  editId.value = node.id;
  form.value = { name: node.name, parentId: node.parentId };
  dialogVisible.value = true;
}

async function handleSubmit() {
  try {
    if (isEdit.value) {
      await departmentStore.update(editId.value, { name: form.value.name, parentId: form.value.parentId });
      ElMessage.success('更新成功');
    } else {
      await departmentStore.create(form.value);
      ElMessage.success('创建成功');
    }
    dialogVisible.value = false;
    departmentStore.fetchTree();
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || '操作失败');
  }
}

async function handleDelete(id: string, name: string) {
  try {
    await ElMessageBox.confirm(`确定要删除班级「${name}」吗？`, '提示', { type: 'warning' });
    await departmentStore.remove(id);
    ElMessage.success('删除成功');
    departmentStore.fetchTree();
  } catch { /* cancelled */ }
}
</script>

<template>
  <div>
    <div class="page-header">
      <h3>班级管理</h3>
      <el-button type="primary" @click="handleAdd()" style="float: right;">新增班级</el-button>
    </div>

    <el-card>
      <el-table :data="departmentStore.tree" row-key="id" stripe default-expand-all>
        <el-table-column prop="name" label="班级名称" />
        <el-table-column label="人员数" width="100">
          <template #default="{ row }">{{ row._count?.employees ?? 0 }}</template>
        </el-table-column>
        <el-table-column label="操作" width="220">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click="handleAdd(row.id)">
              添加子班级
            </el-button>
            <el-button type="primary" text size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="danger" text size="small" @click="handleDelete(row.id, row.name)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="isEdit ? '编辑班级' : '新增班级'" v-model="dialogVisible" width="400px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称" required>
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="父班级" v-if="!isEdit">
          <el-select v-model="form.parentId" clearable placeholder="留空表示顶级班级" style="width: 100%;">
            <el-option v-for="d in departmentStore.list" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
