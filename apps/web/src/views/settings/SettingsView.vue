<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { usersApi } from '@/api/users';
import { ElMessage } from 'element-plus';

const users = ref<any[]>([]);
const loading = ref(false);

const dialogVisible = ref(false);
const dialogMode = ref<'create' | 'role' | 'password'>('role');
const currentUser = ref<any>(null);
const formRole = ref('');
const formPassword = ref('');
const formCreate = ref({ username: '', password: '', role: 'HR' });
const submitting = ref(false);

onMounted(() => fetchUsers());

async function fetchUsers() {
  loading.value = true;
  try {
    const res = await usersApi.list(1, 100);
    users.value = res.data;
  } finally {
    loading.value = false;
  }
}

function openCreateDialog() {
  dialogMode.value = 'create';
  formCreate.value = { username: '', password: '', role: 'HR' };
  dialogVisible.value = true;
}

function openRoleDialog(user: any) {
  dialogMode.value = 'role';
  currentUser.value = user;
  formRole.value = user.role;
  dialogVisible.value = true;
}

function openPasswordDialog(user: any) {
  dialogMode.value = 'password';
  currentUser.value = user;
  formPassword.value = '';
  dialogVisible.value = true;
}

async function handleSubmit() {
  submitting.value = true;
  try {
    if (dialogMode.value === 'create') {
      await usersApi.create(formCreate.value);
      ElMessage.success('账号创建成功');
    } else if (dialogMode.value === 'role') {
      await usersApi.updateRole(currentUser.value.id, formRole.value);
      ElMessage.success('角色更新成功');
    } else {
      await usersApi.resetPassword(currentUser.value.id, formPassword.value);
      ElMessage.success('密码已重置');
    }
    dialogVisible.value = false;
    fetchUsers();
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || '操作失败');
  } finally {
    submitting.value = false;
  }
}

const dialogTitle = () => {
  if (dialogMode.value === 'create') return '新建账号';
  if (dialogMode.value === 'role') return '修改角色';
  return '重置密码';
};
</script>

<template>
  <div>
    <div class="page-header">
      <h3>系统设置</h3>
      <el-button type="primary" @click="openCreateDialog" style="float: right;">
        新建账号
      </el-button>
    </div>

    <el-card>
      <template #header>用户管理</template>
      <el-table :data="users" v-loading="loading" stripe>
        <el-table-column prop="username" label="用户名" width="150" />
        <el-table-column label="角色" width="120">
          <template #default="{ row }">
            <el-tag :type="row.role === 'ADMIN' ? 'danger' : 'warning'" size="small">
              {{ row.role === 'ADMIN' ? '管理员' : '站务部' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="关联人员" min-width="150">
          <template #default="{ row }">{{ row.employee?.name || '-' }}</template>
        </el-table-column>
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ new Date(row.createdAt).toLocaleString() }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click="openRoleDialog(row)">修改角色</el-button>
            <el-button type="warning" text size="small" @click="openPasswordDialog(row)">重置密码</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="dialogTitle()" v-model="dialogVisible" width="440px">
      <!-- Create Account -->
      <el-form v-if="dialogMode === 'create'" :model="formCreate" label-width="80px">
        <el-form-item label="用户名" required>
          <el-input v-model="formCreate.username" placeholder="请输入登录用户名" />
        </el-form-item>
        <el-form-item label="密码" required>
          <el-input v-model="formCreate.password" type="password" show-password placeholder="至少6位" />
        </el-form-item>
        <el-form-item label="角色" required>
          <el-select v-model="formCreate.role" style="width: 100%;">
            <el-option label="管理员" value="ADMIN" />
            <el-option label="站务部" value="HR" />
          </el-select>
        </el-form-item>
      </el-form>

      <!-- Edit Role -->
      <el-form v-else-if="dialogMode === 'role'" label-width="80px">
        <el-form-item label="用户">{{ currentUser?.username }}</el-form-item>
        <el-form-item label="角色">
          <el-select v-model="formRole" style="width: 100%;">
            <el-option label="管理员" value="ADMIN" />
            <el-option label="站务部" value="HR" />
          </el-select>
        </el-form-item>
      </el-form>

      <!-- Reset Password -->
      <el-form v-else label-width="80px">
        <el-form-item label="用户">{{ currentUser?.username }}</el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="formPassword" type="password" show-password placeholder="至少6位" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
