import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: () => import('@/components/AppLayout.vue'),
      children: [
        { path: '', redirect: '/dashboard' },
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('@/views/DashboardView.vue'),
          meta: { title: '消防站基本信息' },
        },
        {
          path: 'employees',
          name: 'EmployeeList',
          component: () => import('@/views/employees/EmployeeList.vue'),
          meta: { title: '人员管理', roles: ['ADMIN', 'HR', 'MANAGER'] },
        },
        {
          path: 'employees/create',
          name: 'EmployeeCreate',
          component: () => import('@/views/employees/EmployeeForm.vue'),
          meta: { title: '新增人员', roles: ['ADMIN', 'HR'] },
        },
        {
          path: 'employees/:id',
          name: 'EmployeeDetail',
          component: () => import('@/views/employees/EmployeeDetail.vue'),
          meta: { title: '人员详情', roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
        },
        {
          path: 'employees/:id/edit',
          name: 'EmployeeEdit',
          component: () => import('@/views/employees/EmployeeForm.vue'),
          meta: { title: '编辑人员', roles: ['ADMIN', 'HR'] },
        },
        {
          path: 'departments',
          name: 'Departments',
          component: () => import('@/views/departments/DepartmentTree.vue'),
          meta: { title: '班级管理', roles: ['ADMIN', 'HR', 'MANAGER'] },
        },
        {
          path: 'attendance',
          name: 'Attendance',
          component: () => import('@/views/attendance/AttendanceClock.vue'),
          meta: { title: '人员在位' },
        },
        {
          path: 'audit',
          name: 'Audit',
          component: () => import('@/views/audit/AuditLog.vue'),
          meta: { title: '审计日志', roles: ['ADMIN'] },
        },
        {
          path: 'settings',
          name: 'Settings',
          component: () => import('@/views/settings/SettingsView.vue'),
          meta: { title: '系统设置', roles: ['ADMIN'] },
        },
      ],
    },
  ],
});

router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore();

  if (to.meta.public) {
    if (authStore.isLoggedIn && to.path === '/login') {
      return next('/dashboard');
    }
    return next();
  }

  if (!authStore.isLoggedIn) {
    const ok = await authStore.tryRefreshAccessToken();
    if (!ok) return next('/login');
  }

  const requiredRoles = to.meta.roles as string[] | undefined;
  if (requiredRoles && !authStore.hasRole(...requiredRoles)) {
    return next('/dashboard');
  }

  next();
});

export default router;
