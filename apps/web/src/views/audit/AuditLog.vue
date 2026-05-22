<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { auditApi } from '@/api/audit';
import dayjs from 'dayjs';

const audits = ref<any[]>([]);
const total = ref(0);
const loading = ref(false);
const page = ref(1);
const pageSize = ref(20);
const action = ref('');
const startDate = ref('');
const endDate = ref('');

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const res = await auditApi.list({
      page: page.value,
      pageSize: pageSize.value,
      action: action.value || undefined,
      startDate: startDate.value || undefined,
      endDate: endDate.value || undefined,
    });
    audits.value = res.data;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  page.value = 1;
  fetchData();
}

function handlePageChange(p: number) {
  page.value = p;
  fetchData();
}
</script>

<template>
  <div>
    <div class="page-header">
      <h3>审计日志</h3>
    </div>

    <el-card style="margin-bottom: 16px;">
      <el-row :gutter="16">
        <el-col :span="5">
          <el-input v-model="action" placeholder="操作类型" clearable />
        </el-col>
        <el-col :span="4">
          <el-date-picker v-model="startDate" type="date" placeholder="开始日期" style="width: 100%;" />
        </el-col>
        <el-col :span="4">
          <el-date-picker v-model="endDate" type="date" placeholder="结束日期" style="width: 100%;" />
        </el-col>
        <el-col :span="3">
          <el-button type="primary" @click="handleSearch">搜索</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-card>
      <el-table :data="audits" v-loading="loading" stripe>
        <el-table-column label="时间" width="170">
          <template #default="{ row }">{{ dayjs(row.createdAt).format('YYYY-MM-DD HH:mm:ss') }}</template>
        </el-table-column>
        <el-table-column label="用户" width="120">
          <template #default="{ row }">{{ row.user?.username || '-' }}</template>
        </el-table-column>
        <el-table-column prop="action" label="操作" width="120" />
        <el-table-column prop="resource" label="资源" width="120" />
        <el-table-column prop="resourceId" label="资源ID" min-width="180" />
        <el-table-column label="详情" width="100">
          <template #default="{ row }">
            <el-popover v-if="row.detail" placement="left" width="400" trigger="click">
              <template #reference>
                <el-button type="primary" text size="small">查看详情</el-button>
              </template>
              <pre style="font-size: 12px; white-space: pre-wrap;">{{ JSON.stringify(row.detail, null, 2) }}</pre>
            </el-popover>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="IP" width="140" />
      </el-table>

      <div style="margin-top: 16px; text-align: right;">
        <el-pagination
          v-model:current-page="page"
          :total="total"
          :page-size="pageSize"
          layout="total, prev, pager, next"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>
