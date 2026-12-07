import { create } from 'zustand';
import type { Me } from '@/types/api';

/**
 * The access token lives only in memory (never localStorage) to limit XSS
 * impact. The long-lived refresh token is an httpOnly cookie the JS can't read.
 */
interface AuthState {
  accessToken: string | null;
  user: Me | null;
  status: 'idle' | 'loading' | 'authenticated' | 'anonymous';
  setSession: (token: string, user?: Me | null) => void;
  setUser: (user: Me | null) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  status: 'idle',
  setSession: (accessToken, user) => set((s) => ({ accessToken, user: user === undefined ? s.user : user, status: 'authenticated' })),
  setUser: (user) => set({ user }),
  clear: () => set({ accessToken: null, user: null, status: 'anonymous' }),
}));

export function hasPermission(user: Me | null, permission: string) {
  if (!user || user.type !== 'STAFF') return false;
  return user.isSuperAdmin || user.permissions.includes(permission);
}
