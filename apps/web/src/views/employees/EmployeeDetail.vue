<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useEmployeeStore } from '@/stores/employee';
import { ElMessage } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import dayjs from 'dayjs';

const route = useRoute();
const router = useRouter();
const employeeStore = useEmployeeStore();
const employee = ref<any>(null);
const uploading = ref(false);

onMounted(async () => {
  await fetchEmployee();
});

async function fetchEmployee() {
  const id = route.params.id as string;
  employee.value = await employeeStore.getById(id);
}

async function handlePhotoChange(options: any) {
  const file = options.file;   // UploadFile instance from el-upload
  const raw = file?.raw || file; // Native File from UploadFile.raw
  if (!raw) return;
  if (raw.size > 5 * 1024 * 1024) {
    ElMessage.warning('照片大小不能超过5MB');
    return;
  }
  uploading.value = true;
  try {
    const result: any = await employeeStore.uploadPhoto(route.params.id as string, raw);
    employee.value.photoUrl = result.photoUrl + '?t=' + Date.now();
    ElMessage.success('照片上传成功');
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || '上传失败');
  } finally {
    uploading.value = false;
  }
}

function beforeUpload(file: any) {
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    ElMessage.error('只能上传图片文件');
    return false;
  }
  return true;
}

const age = computed(() => {
  if (!employee.value?.birthDate) return '';
  return dayjs().diff(dayjs(employee.value.birthDate), 'year') + ' 岁';
});

function fmt(v: any) { return v || '-'; }
function fmtDate(v: any) { return v ? dayjs(v).format('YYYY-MM-DD') : '-'; }
function fmtMonth(v: any) { return v ? dayjs(v).format('YYYY-MM') : '-'; }
</script>

<template>
  <div v-if="employee">
    <div class="page-header">
      <h3>人员详情 — {{ employee.name }}</h3>
      <div style="float: right;">
        <el-button @click="router.push('/employees')">返回列表</el-button>
        <el-button type="primary" @click="router.push(`/employees/${employee.id}/edit`)">
          编辑
        </el-button>
      </div>
    </div>

    <el-row :gutter="20">
      <!-- Left: detail cards -->
      <el-col :span="16">
        <!-- 基本信息 -->
        <el-card>
          <template #header>基本信息</template>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="编号">{{ employee.employeeCode }}</el-descriptions-item>
            <el-descriptions-item label="姓名">{{ employee.name }}</el-descriptions-item>
            <el-descriptions-item label="班级">{{ employee.department?.name }}</el-descriptions-item>
            <el-descriptions-item label="职位">{{ employee.position }}</el-descriptions-item>
            <el-descriptions-item label="入职日期">{{ fmtDate(employee.hireDate) }}</el-descriptions-item>
            <el-descriptions-item label="入职地">{{ fmt(employee.enlistLocation) }}</el-descriptions-item>
            <el-descriptions-item label="调入时间">{{ fmtDate(employee.transferInDate) }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="employee.status === 'ACTIVE' ? 'success' : employee.status === 'INACTIVE' ? 'warning' : employee.status === 'SUSPENDED' ? 'danger' : employee.status === 'TRAINING' ? 'info' : ''" size="small">
                {{ employee.status === 'ACTIVE' ? '在职' : employee.status === 'INACTIVE' ? '休假' : employee.status === 'SUSPENDED' ? '停用' : employee.status === 'TRAINING' ? '培训' : '工差' }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 个人资料 -->
        <el-card style="margin-top: 16px;">
          <template #header>个人资料</template>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="出生年月">{{ fmtMonth(employee.birthDate) }}</el-descriptions-item>
            <el-descriptions-item label="年龄">{{ fmt(age) }}</el-descriptions-item>
            <el-descriptions-item label="民族">{{ fmt(employee.ethnicity) }}</el-descriptions-item>
            <el-descriptions-item label="籍贯">{{ fmt(employee.nativePlace) }}</el-descriptions-item>
            <el-descriptions-item label="文化程度">{{ fmt(employee.education) }}</el-descriptions-item>
            <el-descriptions-item label="政治面貌">{{ fmt(employee.politicalStatus) }}</el-descriptions-item>
            <el-descriptions-item label="党团时间">{{ fmtDate(employee.partyJoinDate) }}</el-descriptions-item>
            <el-descriptions-item label="婚姻状况">{{ fmt(employee.maritalStatus) }}</el-descriptions-item>
            <el-descriptions-item label="身份证号">{{ fmt(employee.idCardNo) }}</el-descriptions-item>
            <el-descriptions-item label="户口性质">{{ fmt(employee.householdType) }}</el-descriptions-item>
            <el-descriptions-item label="家庭住址" :span="2">{{ fmt(employee.homeAddress) }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ fmt(employee.phone) }}</el-descriptions-item>
            <el-descriptions-item label="其他联系方式">{{ fmt(employee.contactInfo) }}</el-descriptions-item>
            <el-descriptions-item label="邮箱" :span="2">{{ fmt(employee.email) }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 消防职业 -->
        <el-card style="margin-top: 16px;">
          <template #header>消防职业信息</template>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="消防衔级">{{ fmt(employee.fireRank) }}</el-descriptions-item>
            <el-descriptions-item label="职业技能鉴定等级">{{ fmt(employee.skillLevel) }}</el-descriptions-item>
            <el-descriptions-item label="消防员证号">{{ fmt(employee.firefighterCertNo) }}</el-descriptions-item>
            <el-descriptions-item label="任命职务">{{ fmt(employee.appointedPosition) }}</el-descriptions-item>
            <el-descriptions-item label="任命命令号">{{ fmt(employee.appointmentOrderNo) }}</el-descriptions-item>
            <el-descriptions-item label="服役年限">{{ employee.serviceYears != null ? employee.serviceYears + ' 年' : '-' }}</el-descriptions-item>
            <el-descriptions-item label="专职年限">{{ employee.professionalYears != null ? employee.professionalYears + ' 年' : '-' }}</el-descriptions-item>
            <el-descriptions-item label="大学生年限">{{ employee.collegeYears != null ? employee.collegeYears + ' 年' : '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 其他信息 -->
        <el-card style="margin-top: 16px;">
          <template #header>其他信息</template>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="工会卡号">{{ fmt(employee.unionCardNo) }}</el-descriptions-item>
            <el-descriptions-item label="驾驶员证信息">{{ fmt(employee.driverLicenseInfo) }}</el-descriptions-item>
            <el-descriptions-item label="奖惩命令号">{{ fmt(employee.rewardsPunishmentsOrderNo) }}</el-descriptions-item>
          </el-descriptions>
          <el-descriptions :column="1" border size="small" style="margin-top: -1px;">
            <el-descriptions-item label="奖惩情况">{{ fmt(employee.rewardsPunishments) }}</el-descriptions-item>
            <el-descriptions-item label="家庭人员情况">{{ fmt(employee.familyInfo) }}</el-descriptions-item>
            <el-descriptions-item label="个人简历">{{ fmt(employee.resume) }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 相关文档 -->
        <el-card style="margin-top: 16px;" v-if="employee.documents?.length">
          <template #header>相关文档</template>
          <el-table :data="employee.documents" stripe>
            <el-table-column prop="name" label="文件名" />
            <el-table-column prop="mimeType" label="类型" width="120" />
            <el-table-column label="大小" width="100">
              <template #default="{ row }">{{ (row.sizeBytes / 1024).toFixed(1) }} KB</template>
            </el-table-column>
            <el-table-column label="上传时间" width="180">
              <template #default="{ row }">{{ dayjs(row.createdAt).format('YYYY-MM-DD HH:mm') }}</template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <!-- Right: photo + account -->
      <el-col :span="8">
        <el-card>
          <template #header>照片</template>
          <div style="text-align: center;">
            <el-avatar
              v-if="employee.photoUrl"
              :src="employee.photoUrl"
              :size="200"
              shape="square"
              style="border-radius: 4px; margin-bottom: 16px;"
            />
            <el-empty v-else description="暂无照片" :image-size="140" />
            <div style="margin-top: 12px;">
              <el-upload
                :show-file-list="false"
                :before-upload="beforeUpload"
                :http-request="handlePhotoChange"
                accept="image/*"
              >
                <el-button :loading="uploading" :icon="UploadFilled">
                  {{ employee.photoUrl ? '更换照片' : '上传照片' }}
                </el-button>
              </el-upload>
            </div>
            <p style="margin-top: 8px; font-size: 12px; color: #999;">支持 JPG/PNG/GIF/WebP，不超过5MB</p>
          </div>
        </el-card>

        <el-card style="margin-top: 16px;" v-if="employee.user">
          <template #header>关联账号</template>
          <p>用户名：{{ employee.user.username }}</p>
          <p>角色：{{ employee.user.role }}</p>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>
