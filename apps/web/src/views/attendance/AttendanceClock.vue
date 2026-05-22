<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAttendanceStore } from '@/stores/attendance';
import { useDepartmentStore } from '@/stores/department';
import { employeesApi } from '@/api/employees';
import { ElMessage } from 'element-plus';

const attendanceStore = useAttendanceStore();
const departmentStore = useDepartmentStore();

const presenceList = ref<any[]>([]);
const loading = ref(false);
const departmentId = ref('');
const statusUpdating = ref<Record<string, boolean>>({});

const statusMap: Record<string, { label: string; type: string }> = {
  ACTIVE: { label: '在位', type: 'success' },
  INACTIVE: { label: '休假', type: 'warning' },
  SUSPENDED: { label: '停用', type: 'danger' },
  TRAINING: { label: '培训', type: 'info' },
  BUSINESS_TRIP: { label: '公差', type: '' },
  OTHER: { label: '其他', type: 'info' },
};

const statusOptions = [
  { label: '在位', value: 'ACTIVE' },
  { label: '休假', value: 'INACTIVE' },
  { label: '培训', value: 'TRAINING' },
  { label: '公差', value: 'BUSINESS_TRIP' },
  { label: '其他', value: 'OTHER' },
];

onMounted(async () => {
  await departmentStore.fetchAll();
  await fetchPresence();
});

async function fetchPresence() {
  loading.value = true;
  try {
    presenceList.value = await attendanceStore.fetchPresence(
      departmentId.value || undefined,
    );
  } finally {
    loading.value = false;
  }
}

function handleFilterChange() {
  fetchPresence();
}

async function handleStatusChange(person: any, newStatus: string) {
  statusUpdating.value[person.id] = true;
  try {
    await employeesApi.updateStatus(person.id, newStatus);
    person.status = newStatus;
    ElMessage.success(`${person.name} 状态已更新为 ${statusMap[newStatus].label}`);
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || '状态更新失败');
  } finally {
    statusUpdating.value[person.id] = false;
  }
}

function statusLabel(status: string) {
  return statusMap[status]?.label || '未知';
}

function statusType(status: string) {
  return statusMap[status]?.type || 'info';
}

const presentCount = () =>
  presenceList.value.filter(p => p.status === 'ACTIVE').length;

const absentCount = () =>
  presenceList.value.filter(p => p.status !== 'ACTIVE').length;
</script>

<template>
  <div>
    <div class="page-header">
      <h3>人员在位</h3>
    </div>

    <el-card style="margin-bottom: 16px;">
      <el-row :gutter="16" align="middle">
        <el-col :span="6">
          <el-select
            v-model="departmentId"
            placeholder="班级筛选"
            clearable
            style="width: 100%;"
            @change="handleFilterChange"
          >
            <el-option
              v-for="d in departmentStore.list"
              :key="d.id"
              :label="d.name"
              :value="d.id"
            />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-tag type="success" size="large" effect="dark" style="line-height: 24px;">
            在位 {{ presentCount() }}
          </el-tag>
          <el-tag type="danger" size="large" effect="dark" style="margin-left: 12px; line-height: 24px;">
            不在位 {{ absentCount() }}
          </el-tag>
        </el-col>
      </el-row>
    </el-card>

    <el-card v-loading="loading">
      <div v-if="presenceList.length === 0 && !loading" style="text-align: center; padding: 60px 0; color: #999;">
        暂无人员数据
      </div>
      <div
        v-else
        style="display: flex; flex-wrap: wrap; gap: 20px; justify-content: center;"
      >
        <div
          v-for="person in presenceList"
          :key="person.id"
          style="
            width: 175px;
            text-align: center;
            padding: 16px 12px;
            border: 1px solid #ebeef5;
            border-radius: 8px;
            background: #fff;
            transition: box-shadow 0.2s;
          "
          @mouseenter="($el as HTMLElement)?.style && (($el as HTMLElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.1)')"
          @mouseleave="($el as HTMLElement)?.style && (($el as HTMLElement).style.boxShadow = 'none')"
        >
          <!-- Photo: 大一寸 33×48mm -->
          <div style="margin-bottom: 10px;">
            <el-avatar
              v-if="person.photoUrl"
              :src="person.photoUrl"
              :size="130"
              shape="square"
              style="border-radius: 4px; width: 130px; height: 190px; object-fit: cover;"
            />
            <div
              v-else
              style="
                width: 130px;
                height: 190px;
                margin: 0 auto;
                border-radius: 4px;
                background: #f5f7fa;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #c0c4cc;
                font-size: 48px;
              "
            >
              {{ person.name?.charAt(0) || '?' }}
            </div>
          </div>

          <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">
            {{ person.name }}
          </div>
          <div style="font-size: 12px; color: #909399; margin-bottom: 2px;">
            {{ person.position }}
          </div>
          <div style="font-size: 12px; color: #c0c4cc; margin-bottom: 10px;">
            {{ person.department?.name }}
          </div>

          <!-- Status dropdown -->
          <el-select
            :model-value="person.status"
            :loading="statusUpdating[person.id]"
            size="small"
            style="width: 100%;"
            @change="(val: string) => handleStatusChange(person, val)"
          >
            <el-option
              v-for="opt in statusOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            >
              <template #default>
                <el-tag :type="statusType(opt.value)" size="small" effect="dark">
                  {{ opt.label }}
                </el-tag>
              </template>
            </el-option>
          </el-select>
        </div>
      </div>
    </el-card>
  </div>
</template>
