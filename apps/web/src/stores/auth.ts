import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '@/api/auth';
import type { UserInfo } from '@personnel/shared';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<UserInfo | null>(null);
  const accessToken = ref<string | null>(null);
  const refreshToken = ref<string | null>(null);

  const isLoggedIn = computed(() => !!accessToken.value);
  const role = computed(() => user.value?.role ?? '');

  function hasRole(...roles: string[]) {
    return roles.includes(role.value);
  }

  async function login(username: string, password: string) {
    const res = await authApi.login(username, password);
    accessToken.value = res.accessToken;
    refreshToken.value = res.refreshToken;
    user.value = res.user;
    localStorage.setItem('accessToken', res.accessToken);
    localStorage.setItem('refreshToken', res.refreshToken);
  }

  async function register(data: { username: string; password: string; name: string }) {
    await authApi.register(data);
  }

  async function fetchMe() {
    try {
      const res = await authApi.me();
      user.value = res.data;
    } catch {
      logout();
    }
  }

  async function tryRefreshAccessToken() {
    const stored = localStorage.getItem('refreshToken');
    if (!stored) return false;
    try {
      const res = await authApi.refresh(stored);
      accessToken.value = res.accessToken;
      refreshToken.value = res.refreshToken;
      user.value = res.user;
      localStorage.setItem('accessToken', res.accessToken);
      localStorage.setItem('refreshToken', res.refreshToken);
      return true;
    } catch {
      logout();
      return false;
    }
  }

  function logout() {
    accessToken.value = null;
    refreshToken.value = null;
    user.value = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  // Restore from localStorage
  const storedToken = localStorage.getItem('accessToken');
  if (storedToken) {
    accessToken.value = storedToken;
    refreshToken.value = localStorage.getItem('refreshToken');
    fetchMe();
  }

  return { user, accessToken, refreshToken, isLoggedIn, role, hasRole, login, register, fetchMe, tryRefreshAccessToken, logout };
});
