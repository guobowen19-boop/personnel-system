<script setup lang="ts">
import { computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const menuItems = computed(() => {
  const items: any[] = [
    { path: '/dashboard', title: '消防站基本信息', icon: 'Odometer' },
    { path: '/attendance', title: '人员在位', icon: 'Clock' },
  ];

  const role = authStore.role;
  if ((['ADMIN', 'HR', 'MANAGER'] as string[]).includes(role)) {
    items.push({ path: '/employees', title: '人员管理', icon: 'User' });
    items.push({ path: '/departments', title: '班级管理', icon: 'OfficeBuilding' });
  }
  if (role === 'ADMIN') {
    items.push({ path: '/audit', title: '审计日志', icon: 'Memo' });
    items.push({ path: '/settings', title: '系统设置', icon: 'Setting' });
  }
  return items;
});

const activeMenu = computed(() => {
  const path = route.path;
  if (path.startsWith('/employees')) return '/employees';
  if (path.startsWith('/departments')) return '/departments';
  if (path.startsWith('/attendance')) return '/attendance';
  return path;
});

const roleLabel = computed(() => {
  const map: Record<string, string> = {
    ADMIN: '管理员',
    HR: '站务部',
    MANAGER: '经理',
    EMPLOYEE: '人员',
  };
  return map[authStore.role] || authStore.role || '';
});

function navigate(path: string) {
  router.push(path);
}

function handleLogout() {
  const token = authStore.refreshToken;
  if (token) {
    import('@/api/auth').then((m) => {
      m.authApi.logout(token).catch(() => {});
    });
  }
  authStore.logout();
  router.push('/login');
}
</script>

<template>
  <div class="app-layout">
    <!-- ========== 侧边栏 ========== -->
    <aside class="app-sidebar">
      <div class="logo">
        <span class="icon">🔥</span>
        <span>人员管理系统</span>
      </div>

      <el-menu
        :default-active="activeMenu"
        background-color="transparent"
        text-color="rgba(255,255,255,0.65)"
        active-text-color="#fff"
        router
        style="flex: 1;"
      >
        <el-menu-item
          v-for="item in menuItems"
          :key="item.path"
          :index="item.path"
          @click="navigate(item.path)"
        >
          <span>{{ item.title }}</span>
        </el-menu-item>
      </el-menu>

      <!-- 底部装饰 -->
      <div style="padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.06);">
        <div style="font-size: 11px; color: rgba(255,255,255,0.25); text-align: center;">
          南法信消防站 · v1.0
        </div>
      </div>
    </aside>

    <!-- ========== 主区域 ========== -->
    <div class="app-main">
      <header class="app-header">
        <div class="user-info">
          <span style="font-weight: 600; color: #303133;">{{ authStore.user?.username }}</span>
          <el-tag size="small" effect="dark" round>{{ roleLabel }}</el-tag>
          <el-button
            size="small"
            @click="handleLogout"
            style="margin-left: 4px;"
          >
            退出登录
          </el-button>
        </div>
      </header>

      <main class="app-content">
        <router-view />
      </main>
    </div>
  </div>
</template>
