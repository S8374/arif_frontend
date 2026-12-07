'use client';

import { useEffect } from 'react';
import { api, refreshSession } from '@/lib/api/client';
import { useAuthStore } from '@/stores/auth-store';
import type { Me } from '@/types/api';

/** Restores the session on page load from the httpOnly refresh cookie. */
export function AuthBootstrap() {
  useEffect(() => {
    const { status } = useAuthStore.getState();
    if (status !== 'idle') return;
    useAuthStore.setState({ status: 'loading' });
    void (async () => {
      const token = await refreshSession();
      if (!token) return;
      try {
        useAuthStore.getState().setUser(await api.get<Me>('/auth/me'));
      } catch {
        useAuthStore.getState().clear();
      }
    })();
  }, []);
  return null;
}
