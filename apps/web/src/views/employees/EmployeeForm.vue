<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useEmployeeStore } from '@/stores/employee';
import { useDepartmentStore } from '@/stores/department';
import { ElMessage } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import dayjs from 'dayjs';

const route = useRoute();
const router = useRouter();
const employeeStore = useEmployeeStore();
const departmentStore = useDepartmentStore();

const isEdit = !!route.params.id;
const loading = ref(false);
const uploading = ref(false);
const previewUrl = ref('');
const activeTab = ref('basic');

const form = ref({
  name: '',
  employeeCode: '',
  departmentId: '',
  position: '',
  email: '',
  phone: '',
  hireDate: dayjs().format('YYYY-MM-DD'),
  status: 'ACTIVE' as string,
  fireRank: '',
  skillLevel: '',
  appointedPosition: '',
  appointmentOrderNo: '',
  idCardNo: '',
  firefighterCertNo: '',
  birthDate: '',
  ethnicity: '',
  education: '',
  politicalStatus: '',
  partyJoinDate: '',
  maritalStatus: '',
  transferInDate: '',
  familyInfo: '',
  enlistLocation: '',
  nativePlace: '',
  householdType: '',
  homeAddress: '',
  contactInfo: '',
  resume: '',
  serviceYears: undefined as number | undefined,
  professionalYears: undefined as number | undefined,
  collegeYears: undefined as number | undefined,
  unionCardNo: '',
  rewardsPunishments: '',
  rewardsPunishmentsOrderNo: '',
  driverLicenseInfo: '',
});

const computedAge = computed(() => {
  if (!form.value.birthDate) return '';
  const birth = dayjs(form.value.birthDate);
  const now = dayjs();
  return now.diff(birth, 'year') + ' 岁';
});

const dateFields = ['hireDate', 'birthDate', 'partyJoinDate', 'transferInDate'];

onMounted(async () => {
  await departmentStore.fetchAll();
  if (isEdit) {
    const data = await employeeStore.getById(route.params.id as string);
    form.value = {
      name: data.name,
      employeeCode: data.employeeCode,
      departmentId: data.departmentId,
      position: data.position,
      email: data.email || '',
      phone: data.phone || '',
      hireDate: dayjs(data.hireDate).format('YYYY-MM-DD'),
      status: data.status,
      fireRank: data.fireRank || '',
      skillLevel: data.skillLevel || '',
      appointedPosition: data.appointedPosition || '',
      appointmentOrderNo: data.appointmentOrderNo || '',
      idCardNo: data.idCardNo || '',
      firefighterCertNo: data.firefighterCertNo || '',
      birthDate: data.birthDate ? dayjs(data.birthDate).format('YYYY-MM-DD') : '',
      ethnicity: data.ethnicity || '',
      education: data.education || '',
      politicalStatus: data.politicalStatus || '',
      partyJoinDate: data.partyJoinDate ? dayjs(data.partyJoinDate).format('YYYY-MM-DD') : '',
      maritalStatus: data.maritalStatus || '',
      transferInDate: data.transferInDate ? dayjs(data.transferInDate).format('YYYY-MM-DD') : '',
      familyInfo: data.familyInfo || '',
      enlistLocation: data.enlistLocation || '',
      nativePlace: data.nativePlace || '',
      householdType: data.householdType || '',
      homeAddress: data.homeAddress || '',
      contactInfo: data.contactInfo || '',
      resume: data.resume || '',
      serviceYears: data.serviceYears,
      professionalYears: data.professionalYears,
      collegeYears: data.collegeYears,
      unionCardNo: data.unionCardNo || '',
      rewardsPunishments: data.rewardsPunishments || '',
      rewardsPunishmentsOrderNo: data.rewardsPunishmentsOrderNo || '',
      driverLicenseInfo: data.driverLicenseInfo || '',
    };
    if (data.photoUrl) {
      previewUrl.value = data.photoUrl;
    }
  }
});

function fmtDate(v: string) {
  return v ? new Date(v).toISOString() : undefined;
}

async function handleSubmit() {
  loading.value = true;
  try {
    const payload: any = {
      ...form.value,
      hireDate: new Date(form.value.hireDate).toISOString(),
      birthDate: fmtDate(form.value.birthDate),
      partyJoinDate: fmtDate(form.value.partyJoinDate),
      transferInDate: fmtDate(form.value.transferInDate),
      email: form.value.email || undefined,
      phone: form.value.phone || undefined,
    };
    let employeeId = route.params.id as string;
    if (isEdit) {
      await employeeStore.update(employeeId, payload);
      ElMessage.success('更新成功');
    } else {
      const result: any = await employeeStore.create(payload);
      employeeId = result.id;
      ElMessage.success('创建成功');
    }
    router.push(`/employees/${employeeId}`);
  } catch (e: any) {
    ElMessage.error(e.response?.data?.message || '操作失败');
  } finally {
    loading.value = false;
  }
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
    previewUrl.value = result.photoUrl + '?t=' + Date.now();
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
</script>

<template>
  <div>
    <div class="page-header">
      <h3>{{ isEdit ? '编辑人员' : '新增人员' }}</h3>
    </div>

    <!-- Photo card (edit mode only, above tabs) -->
    <el-card v-if="isEdit" style="margin-bottom: 16px;">
      <template #header>人员照片</template>
      <el-row align="middle">
        <el-col :span="4" style="text-align: center;">
          <el-avatar
            v-if="previewUrl"
            :src="previewUrl"
            :size="100"
            shape="square"
            style="border-radius: 4px;"
          />
          <el-empty v-else description="暂无照片" :image-size="60" />
        </el-col>
        <el-col :span="20">
          <el-upload
            :show-file-list="false"
            :before-upload="beforeUpload"
            :http-request="handlePhotoChange"
            accept="image/*"
          >
            <el-button type="primary" :loading="uploading" :icon="UploadFilled">
              {{ previewUrl ? '更换照片' : '上传照片' }}
            </el-button>
          </el-upload>
          <span style="margin-left: 12px; font-size: 12px; color: #999;">支持 JPG/PNG/GIF/WebP，不超过5MB</span>
        </el-col>
      </el-row>
    </el-card>

    <el-card>
      <el-tabs v-model="activeTab">
        <!-- Tab 1: 基本信息 -->
        <el-tab-pane label="基本信息" name="basic">
          <el-form :model="form" label-width="130px" style="max-width: 800px;">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="姓名" required>
                  <el-input v-model="form.name" placeholder="请输入姓名" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="编号" required>
                  <el-input v-model="form.employeeCode" :disabled="isEdit" placeholder="大写字母+数字+横线" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="班级" required>
                  <el-select v-model="form.departmentId" style="width: 100%;" placeholder="请选择班级">
                    <el-option v-for="d in departmentStore.list" :key="d.id" :label="d.name" :value="d.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="职位" required>
                  <el-input v-model="form.position" placeholder="请输入职位" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="入职日期" required>
                  <el-date-picker v-model="form.hireDate" type="date" style="width: 100%;" placeholder="选择日期" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="入职地">
                  <el-input v-model="form.enlistLocation" placeholder="请输入入职地" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="调入时间">
                  <el-date-picker v-model="form.transferInDate" type="date" style="width: 100%;" placeholder="选择日期" />
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="isEdit">
                <el-form-item label="状态">
                  <el-select v-model="form.status" style="width: 100%;">
                    <el-option label="在职" value="ACTIVE" />
                    <el-option label="休假" value="INACTIVE" />
                    <el-option label="停用" value="SUSPENDED" />
                    <el-option label="培训" value="TRAINING" />
                    <el-option label="工差" value="BUSINESS_TRIP" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-tab-pane>

        <!-- Tab 2: 个人资料 -->
        <el-tab-pane label="个人资料" name="personal">
          <el-form :model="form" label-width="130px" style="max-width: 800px;">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="出生年月">
                  <el-date-picker v-model="form.birthDate" type="month" style="width: 100%;" placeholder="选择月份"
                    value-format="YYYY-MM-DD" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="年龄">
                  <el-input :model-value="computedAge" disabled placeholder="根据出生年月自动计算" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="民族">
                  <el-input v-model="form.ethnicity" placeholder="如：汉族" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="籍贯">
                  <el-input v-model="form.nativePlace" placeholder="请输入籍贯" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="文化程度">
                  <el-select v-model="form.education" style="width: 100%;" placeholder="请选择">
                    <el-option label="初中" value="初中" />
                    <el-option label="高中" value="高中" />
                    <el-option label="中专" value="中专" />
                    <el-option label="大专" value="大专" />
                    <el-option label="本科" value="本科" />
                    <el-option label="硕士" value="硕士" />
                    <el-option label="博士" value="博士" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="政治面貌">
                  <el-select v-model="form.politicalStatus" style="width: 100%;" placeholder="请选择">
                    <el-option label="中共党员" value="中共党员" />
                    <el-option label="中共预备党员" value="中共预备党员" />
                    <el-option label="共青团员" value="共青团员" />
                    <el-option label="群众" value="群众" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="党团时间">
                  <el-date-picker v-model="form.partyJoinDate" type="date" style="width: 100%;" placeholder="选择日期" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="婚姻状况">
                  <el-select v-model="form.maritalStatus" style="width: 100%;" placeholder="请选择">
                    <el-option label="未婚" value="未婚" />
                    <el-option label="已婚" value="已婚" />
                    <el-option label="离异" value="离异" />
                    <el-option label="丧偶" value="丧偶" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="身份证号">
                  <el-input v-model="form.idCardNo" maxlength="18" placeholder="18位身份证号码" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="户口性质">
                  <el-select v-model="form.householdType" style="width: 100%;" placeholder="请选择">
                    <el-option label="农业户口" value="农业户口" />
                    <el-option label="非农业户口" value="非农业户口" />
                    <el-option label="居民户口" value="居民户口" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="家庭住址">
                  <el-input v-model="form.homeAddress" placeholder="请输入详细地址" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="联系电话">
                  <el-input v-model="form.phone" placeholder="手机号码" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="其他联系方式">
                  <el-input v-model="form.contactInfo" placeholder="微信/QQ/备用电话等" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="邮箱">
                  <el-input v-model="form.email" placeholder="电子邮箱地址" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-tab-pane>

        <!-- Tab 3: 消防职业 -->
        <el-tab-pane label="消防职业" name="fire">
          <el-form :model="form" label-width="150px" style="max-width: 800px;">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="消防衔级">
                  <el-select v-model="form.fireRank" style="width: 100%;" placeholder="请选择">
                    <el-option-group label="管理指挥人员">
                      <el-option label="总队级正职" value="总队级正职" />
                      <el-option label="总队级副职" value="总队级副职" />
                      <el-option label="支队级正职" value="支队级正职" />
                      <el-option label="支队级副职" value="支队级副职" />
                      <el-option label="大队级正职" value="大队级正职" />
                      <el-option label="大队级副职" value="大队级副职" />
                      <el-option label="站级正职" value="站级正职" />
                      <el-option label="站级副职" value="站级副职" />
                    </el-option-group>
                    <el-option-group label="消防员">
                      <el-option label="一级消防长" value="一级消防长" />
                      <el-option label="二级消防长" value="二级消防长" />
                      <el-option label="三级消防长" value="三级消防长" />
                      <el-option label="一级消防士" value="一级消防士" />
                      <el-option label="二级消防士" value="二级消防士" />
                      <el-option label="三级消防士" value="三级消防士" />
                      <el-option label="四级消防士" value="四级消防士" />
                      <el-option label="预备消防员" value="预备消防员" />
                    </el-option-group>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="职业技能鉴定等级">
                  <el-select v-model="form.skillLevel" style="width: 100%;" placeholder="请选择">
                    <el-option label="初级" value="初级" />
                    <el-option label="中级" value="中级" />
                    <el-option label="高级" value="高级" />
                    <el-option label="技师" value="技师" />
                    <el-option label="高级技师" value="高级技师" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="消防员证号">
                  <el-input v-model="form.firefighterCertNo" placeholder="请输入消防员证号" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="任命职务">
                  <el-input v-model="form.appointedPosition" placeholder="请输入任命职务" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="任命命令号">
                  <el-input v-model="form.appointmentOrderNo" placeholder="请输入任命命令号" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-divider content-position="left">年限信息</el-divider>
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="服役年限">
                  <el-input-number v-model="form.serviceYears" :min="0" :max="99" style="width: 100%;" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="专职年限">
                  <el-input-number v-model="form.professionalYears" :min="0" :max="99" style="width: 100%;" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="大学生年限">
                  <el-input-number v-model="form.collegeYears" :min="0" :max="99" style="width: 100%;" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-tab-pane>

        <!-- Tab 4: 其他信息 -->
        <el-tab-pane label="其他信息" name="other">
          <el-form :model="form" label-width="130px" style="max-width: 800px;">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="工会卡号">
                  <el-input v-model="form.unionCardNo" placeholder="请输入工会卡号" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="驾驶员证信息">
                  <el-input v-model="form.driverLicenseInfo" placeholder="准驾车型/证号/有效期等" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="奖惩命令号">
                  <el-input v-model="form.rewardsPunishmentsOrderNo" placeholder="奖惩相关命令号" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="奖惩情况">
              <el-input v-model="form.rewardsPunishments" type="textarea" :rows="4" placeholder="请输入奖惩情况" />
            </el-form-item>
            <el-form-item label="家庭人员情况">
              <el-input v-model="form.familyInfo" type="textarea" :rows="4" placeholder="请填写家庭成员信息" />
            </el-form-item>
            <el-form-item label="个人简历">
              <el-input v-model="form.resume" type="textarea" :rows="6" placeholder="请填写个人简历，包括教育经历、工作经历等" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #ebeef5; text-align: center;">
        <el-button type="primary" :loading="loading" @click="handleSubmit" size="large">
          {{ isEdit ? '保存修改' : '创建人员' }}
        </el-button>
        <el-button @click="router.push('/employees')" size="large">取消</el-button>
      </div>
    </el-card>

    <!-- Photo placeholder for new mode -->
    <el-card v-if="!isEdit" style="margin-top: 16px;">
      <template #header>人员照片</template>
      <div style="text-align: center; color: #999; padding: 20px 0;">
        <p>保存人员信息后即可上传照片</p>
      </div>
    </el-card>
  </div>
</template>
