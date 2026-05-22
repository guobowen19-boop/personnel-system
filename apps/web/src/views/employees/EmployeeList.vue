<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useEmployeeStore } from '@/stores/employee';
import { useDepartmentStore } from '@/stores/department';
import { ElMessage, ElMessageBox } from 'element-plus';

const router = useRouter();
const employeeStore = useEmployeeStore();
const departmentStore = useDepartmentStore();

const search = ref('');
const departmentId = ref('');
const status = ref('');
const page = ref(1);
const pageSize = ref(20);

onMounted(() => {
  departmentStore.fetchAll();
  fetchData();
});

async function fetchData() {
  await employeeStore.fetchList({
    page: page.value,
    pageSize: pageSize.value,
    sortBy: 'createdAt',
    sortOrder: 'desc',
    search: search.value || undefined,
    departmentId: departmentId.value || undefined,
    status: (status.value as any) || undefined,
  });
}

function handleSearch() {
  page.value = 1;
  fetchData();
}

function handleReset() {
  search.value = '';
  departmentId.value = '';
  status.value = '';
  page.value = 1;
  fetchData();
}

function handlePageChange(p: number) {
  page.value = p;
  fetchData();
}

async function handleDelete(id: string, name: string) {
  try {
    await ElMessageBox.confirm(`确定要删除人员「${name}」吗？此操作不可恢复。`, '提示', { type: 'warning' });
    await employeeStore.remove(id);
    ElMessage.success('操作成功');
    fetchData();
  } catch { /* cancelled */ }
}

function photoSrc(url: string | null) {
  if (!url) return '';
  return url.startsWith('http') ? url : url;
}
</script>

<template>
  <div>
    <div class="page-header">
      <h3>人员管理</h3>
      <el-button type="primary" @click="router.push('/employees/create')" style="float: right;">
        新增人员
      </el-button>
    </div>

    <el-card style="margin-bottom: 16px;">
      <el-row :gutter="16">
        <el-col :span="6">
          <el-input v-model="search" placeholder="姓名/编号/职位" clearable @keyup.enter="handleSearch" />
        </el-col>
        <el-col :span="5">
          <el-select v-model="departmentId" placeholder="班级筛选" clearable style="width: 100%;" @change="handleSearch">
            <el-option
              v-for="d in departmentStore.list"
              :key="d.id"
              :label="d.name"
              :value="d.id"
            />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="status" placeholder="状态" clearable style="width: 100%;" @change="handleSearch">
            <el-option label="在职" value="ACTIVE" />
            <el-option label="休假" value="INACTIVE" />
            <el-option label="停用" value="SUSPENDED" />
            <el-option label="培训" value="TRAINING" />
            <el-option label="工差" value="BUSINESS_TRIP" />
          </el-select>
        </el-col>
        <el-col :span="9">
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-card>
      <el-table :data="employeeStore.list" v-loading="employeeStore.loading" stripe>
        <el-table-column label="照片" width="70" align="center">
          <template #default="{ row }">
            <el-avatar
              v-if="row.photoUrl"
              :src="photoSrc(row.photoUrl)"
              :size="36"
              shape="square"
              style="border-radius: 4px;"
            />
            <el-avatar
              v-else
              :size="36"
              shape="square"
              style="border-radius: 4px; background: #f0f2f5; color: #999; font-size: 14px;"
            >
              {{ row.name?.charAt(0) || '?' }}
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="employeeCode" label="编号" width="120" />
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column label="班级" width="150">
          <template #default="{ row }">{{ row.department?.name }}</template>
        </el-table-column>
        <el-table-column prop="position" label="职位" width="150" />
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="phone" label="电话" width="140" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'ACTIVE' ? 'success' : row.status === 'INACTIVE' ? 'warning' : row.status === 'SUSPENDED' ? 'danger' : row.status === 'TRAINING' ? 'info' : ''" size="small">
              {{ row.status === 'ACTIVE' ? '在职' : row.status === 'INACTIVE' ? '休假' : row.status === 'SUSPENDED' ? '停用' : row.status === 'TRAINING' ? '培训' : '工差' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click="router.push(`/employees/${row.id}`)">
              查看
            </el-button>
            <el-button type="primary" text size="small" @click="router.push(`/employees/${row.id}/edit`)">
              编辑
            </el-button>
            <el-button type="danger" text size="small" @click="handleDelete(row.id, row.name)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div style="margin-top: 16px; text-align: right;">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="employeeStore.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>
