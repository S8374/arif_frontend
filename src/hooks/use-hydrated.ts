'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * false during SSR and the hydration render, true afterwards. Used to avoid
 * hydration mismatches for state that only exists in the browser (e.g. the
 * localStorage-persisted cart).
 */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
