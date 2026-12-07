'use client';

import { hasPermission, useAuthStore } from '@/stores/auth-store';

/** UI-only permission check (the API is the real enforcement point). */
export function useCan() {
  const user = useAuthStore((s) => s.user);
  return (...permissions: string[]) => permissions.some((p) => hasPermission(user, p));
}
