<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useAttendanceStore } from '@/stores/attendance';
import { useDepartmentStore } from '@/stores/department';
import { settingsApi } from '@/api/settings';
import { ElMessage } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';

const router = useRouter();
const authStore = useAuthStore();
const attendanceStore = useAttendanceStore();
const departmentStore = useDepartmentStore();

const editing = ref(false);
const saving = ref(false);
const uploadingPhoto = ref(false);
const stationPhoto = ref('');
const clockingIn = ref(false);
const clockingOut = ref(false);

const form = ref({
  station_name: '',
  station_address: '',
  station_phone: '',
  station_description: '',
});

onMounted(async () => {
  if (authStore.user?.employeeId) {
    try { await attendanceStore.fetchMyToday(); } catch { /* ignore */ }
  }
  try { await departmentStore.fetchAll(); } catch { /* ignore */ }
  try {
    const s = await settingsApi.getAll();
    form.value.station_name = s.station_name || '';
    form.value.station_address = s.station_address || '';
    form.value.station_phone = s.station_phone || '';
    form.value.station_description = s.station_description || '';
    stationPhoto.value = s.site_photo || '';
  } catch { /* ignore */ }
});

async function handleSave() {
  saving.value = true;
  try {
    await settingsApi.updateAll(form.value);
    ElMessage.success('保存成功');
    editing.value = false;
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || '保存失败');
  } finally {
    saving.value = false;
  }
}

async function handlePhotoUpload(options: any) {
  const file = options.file;
  const raw = file?.raw || file;
  if (!raw) return;
  if (raw.size > 5 * 1024 * 1024) {
    ElMessage.warning('照片大小不能超过5MB');
    return;
  }
  uploadingPhoto.value = true;
  try {
    const result: any = await settingsApi.uploadPhoto(raw);
    stationPhoto.value = result.url + '?t=' + Date.now();
    ElMessage.success('照片上传成功');
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || '上传失败');
  } finally {
    uploadingPhoto.value = false;
  }
}

function beforeUpload(file: any) {
  if (!file.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件');
    return false;
  }
  return true;
}

async function handleClockIn() {
  clockingIn.value = true;
  try {
    await attendanceStore.clockIn();
    ElMessage.success('打卡成功！');
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || '打卡失败');
  } finally {
    clockingIn.value = false;
  }
}

async function handleClockOut() {
  clockingOut.value = true;
  try {
    await attendanceStore.clockOut();
    ElMessage.success('签退成功！');
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || '签退失败');
  } finally {
    clockingOut.value = false;
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <h3>消防站基本信息</h3>
      <div>
        <el-button v-if="!editing" type="primary" @click="editing = true">编辑信息</el-button>
        <el-button v-if="editing" type="primary" :loading="saving" @click="handleSave">保存</el-button>
        <el-button v-if="editing" @click="editing = false">取消</el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-icon blue">
          <span style="font-size: 22px;">🏢</span>
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ departmentStore.list.length || 0 }}</div>
          <div class="stat-label">班级总数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green">
          <span style="font-size: 22px;">👥</span>
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ departmentStore.list.length || '-' }}</div>
          <div class="stat-label">在编班级</div>
        </div>
      </div>
      <div class="stat-card" v-if="authStore.user?.employeeId">
        <div class="stat-icon orange">
          <span style="font-size: 22px;">🕐</span>
        </div>
        <div class="stat-body">
          <div class="stat-value">
            {{ attendanceStore.todayStatus?.clockedIn ? '已打卡' : '未打卡' }}
          </div>
          <div class="stat-label">今日考勤</div>
        </div>
      </div>
    </div>

    <!-- 消防站照片 + 基本信息 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <!-- 照片卡片 -->
      <el-col :span="10">
        <el-card>
          <template #header>
            <span style="font-weight: 600;">消防站照片</span>
          </template>
          <div style="text-align: center;">
            <div v-if="stationPhoto" style="margin-bottom: 16px;">
              <el-image
                :src="stationPhoto"
                style="width: 100%; max-height: 300px; border-radius: 8px;"
                fit="cover"
              />
            </div>
            <el-empty v-else description="暂无照片" :image-size="80" />
            <div style="margin-top: 12px;">
              <el-upload
                :show-file-list="false"
                :before-upload="beforeUpload"
                :http-request="handlePhotoUpload"
                accept="image/*"
              >
                <el-button :loading="uploadingPhoto" :icon="UploadFilled" size="small">
                  {{ stationPhoto ? '更换照片' : '上传照片' }}
                </el-button>
              </el-upload>
              <p style="margin-top: 6px; font-size: 12px; color: #c0c4cc;">JPG / PNG / WebP，不超过 5MB</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 基本信息卡片 -->
      <el-col :span="14">
        <el-card>
          <template #header>
            <span style="font-weight: 600;">基本信息</span>
          </template>

          <el-descriptions v-if="!editing" :column="2" border size="small">
            <el-descriptions-item label="消防站名称" :span="2">
              {{ form.station_name || '未设置' }}
            </el-descriptions-item>
            <el-descriptions-item label="联系电话">
              {{ form.station_phone || '未设置' }}
            </el-descriptions-item>
            <el-descriptions-item label="地址">
              {{ form.station_address || '未设置' }}
            </el-descriptions-item>
            <el-descriptions-item label="简介" :span="2">
              {{ form.station_description || '未设置' }}
            </el-descriptions-item>
          </el-descriptions>

          <el-form v-else :model="form" label-width="100px">
            <el-form-item label="消防站名称">
              <el-input v-model="form.station_name" placeholder="请输入消防站名称" />
            </el-form-item>
            <el-form-item label="联系电话">
              <el-input v-model="form.station_phone" placeholder="请输入联系电话" />
            </el-form-item>
            <el-form-item label="地址">
              <el-input v-model="form.station_address" placeholder="请输入地址" />
            </el-form-item>
            <el-form-item label="简介">
              <el-input
                v-model="form.station_description"
                type="textarea"
                :rows="4"
                placeholder="请输入消防站简介"
              />
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷入口 + 考勤 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span style="font-weight: 600;">快捷入口</span>
          </template>
          <el-row :gutter="12">
            <el-col :span="8">
              <div
                class="quick-link"
                @click="router.push('/employees')"
                style="text-align: center; padding: 20px 8px; border-radius: 10px; cursor: pointer; transition: all 0.25s; background: #fafbfc;"
                @mouseenter="($el as HTMLElement).style.background = '#fdf5f5'; ($el as HTMLElement).style.transform = 'translateY(-2px)';"
                @mouseleave="($el as HTMLElement).style.background = '#fafbfc'; ($el as HTMLElement).style.transform = 'translateY(0)';"
              >
                <div style="font-size: 28px; margin-bottom: 8px;">👥</div>
                <div style="font-size: 13px; font-weight: 500;">人员管理</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div
                class="quick-link"
                @click="router.push('/departments')"
                style="text-align: center; padding: 20px 8px; border-radius: 10px; cursor: pointer; transition: all 0.25s; background: #fafbfc;"
                @mouseenter="($el as HTMLElement).style.background = '#fdf5f5'; ($el as HTMLElement).style.transform = 'translateY(-2px)';"
                @mouseleave="($el as HTMLElement).style.background = '#fafbfc'; ($el as HTMLElement).style.transform = 'translateY(0)';"
              >
                <div style="font-size: 28px; margin-bottom: 8px;">🏢</div>
                <div style="font-size: 13px; font-weight: 500;">班级管理</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div
                class="quick-link"
                @click="router.push('/attendance')"
                style="text-align: center; padding: 20px 8px; border-radius: 10px; cursor: pointer; transition: all 0.25s; background: #fafbfc;"
                @mouseenter="($el as HTMLElement).style.background = '#fdf5f5'; ($el as HTMLElement).style.transform = 'translateY(-2px)';"
                @mouseleave="($el as HTMLElement).style.background = '#fafbfc'; ($el as HTMLElement).style.transform = 'translateY(0)';"
              >
                <div style="font-size: 28px; margin-bottom: 8px;">📍</div>
                <div style="font-size: 13px; font-weight: 500;">人员在位</div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>

      <el-col :span="12" v-if="authStore.user?.employeeId">
        <el-card>
          <template #header>
            <span style="font-weight: 600;">今日考勤</span>
          </template>
          <div v-if="attendanceStore.todayStatus" style="text-align: center; padding: 10px 0;">
            <div style="display: flex; gap: 24px; justify-content: center; margin-bottom: 20px;">
              <div>
                <div style="font-size: 12px; color: #909399; margin-bottom: 4px;">上班打卡</div>
                <el-tag
                  :type="attendanceStore.todayStatus.clockedIn ? 'success' : 'info'"
                  size="large"
                  effect="dark"
                  round
                >
                  {{ attendanceStore.todayStatus.clockedIn ? '✓ 已打卡' : '待打卡' }}
                </el-tag>
              </div>
              <div>
                <div style="font-size: 12px; color: #909399; margin-bottom: 4px;">下班签退</div>
                <el-tag
                  :type="attendanceStore.todayStatus.clockedOut ? 'success' : 'info'"
                  size="large"
                  effect="dark"
                  round
                >
                  {{ attendanceStore.todayStatus.clockedOut ? '✓ 已签退' : '待签退' }}
                </el-tag>
              </div>
            </div>
            <div style="display: flex; gap: 12px; justify-content: center;">
              <el-button
                type="primary"
                :disabled="attendanceStore.todayStatus.clockedIn"
                :loading="clockingIn"
                @click="handleClockIn"
                round
              >
                上班打卡
              </el-button>
              <el-button
                type="warning"
                :disabled="!attendanceStore.todayStatus.clockedIn || attendanceStore.todayStatus.clockedOut"
                :loading="clockingOut"
                @click="handleClockOut"
                round
              >
                下班签退
              </el-button>
            </div>
          </div>
          <div v-else style="text-align: center; padding: 20px 0; color: #909399;">
            暂无考勤数据
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>
