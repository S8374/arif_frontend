'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/client';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import type { Me } from '@/types/api';
import { mergeCartAfterLogin } from '../cart/use-cart';

export function useAuth() {
  const { user, status } = useAuthStore();
  const qc = useQueryClient();
  const router = useRouter();

  async function establish(accessToken: string) {
    useAuthStore.getState().setSession(accessToken);
    const me = await api.get<Me>('/auth/me');
    useAuthStore.getState().setUser(me);
    if (me.customerId) await mergeCartAfterLogin();
    return me;
  }

  return {
    user,
    status,
    isAuthenticated: status === 'authenticated' && !!user,
    isLoading: status === 'idle' || status === 'loading' || (status === 'authenticated' && !user),
    async login(email: string, password: string, opts: { admin?: boolean } = {}) {
      const { accessToken } = await api.post<{ accessToken: string }>(opts.admin ? '/auth/admin/login' : '/auth/login', { email, password });
      return establish(accessToken);
    },
    async register(input: { name: string; email: string; phone: string; password: string }) {
      const { accessToken } = await api.post<{ accessToken: string }>('/auth/register', input);
      return establish(accessToken);
    },
    async logout(redirectTo = '/') {
      await api.post('/auth/logout').catch(() => undefined);
      useAuthStore.getState().clear();
      useCartStore.getState().clear();
      qc.clear();
      router.replace(redirectTo);
      router.refresh();
    },
  };
}
