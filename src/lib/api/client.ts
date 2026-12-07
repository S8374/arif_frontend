'use client';

import { useAuthStore } from '@/stores/auth-store';
import type { ApiFailure, ApiSuccess, Paginated } from '@/types/api';
import { ApiError } from './errors';

type Query = Record<string, string | number | boolean | undefined | null | string[]>;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Query;
  /** Skip the automatic refresh-and-retry on 401. */
  noRefresh?: boolean;
  signal?: AbortSignal;
}

export function buildQuery(query?: Query) {
  if (!query) return '';
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === '') continue;
    p.set(k, Array.isArray(v) ? v.join(',') : String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : '';
}

let refreshing: Promise<string | null> | null = null;

/** Exchanges the httpOnly refresh cookie for a new access token. Concurrent callers share one request. */
export function refreshSession(): Promise<string | null> {
  refreshing ??= (async () => {
    try {
      const res = await fetch('/api/v1/auth/refresh', { method: 'POST', credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } });
      if (!res.ok) {
        useAuthStore.getState().clear();
        return null;
      }
      const json = (await res.json()) as ApiSuccess<{ accessToken: string }>;
      useAuthStore.getState().setSession(json.data.accessToken);
      return json.data.accessToken;
    } catch {
      return null;
    } finally {
      setTimeout(() => (refreshing = null), 0);
    }
  })();
  return refreshing;
}

async function raw<T>(path: string, opts: RequestOptions = {}): Promise<ApiSuccess<T>> {
  const send = (token: string | null) =>
    fetch(`/api/v1${path}${buildQuery(opts.query)}`, {
      method: opts.method ?? 'GET',
      credentials: 'same-origin',
      signal: opts.signal,
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
        ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });

  let res = await send(useAuthStore.getState().accessToken);
  if (res.status === 401 && !opts.noRefresh && useAuthStore.getState().status !== 'anonymous') {
    const token = await refreshSession();
    if (token) res = await send(token);
  }
  if (res.status === 204) return { success: true, data: undefined as T };
  const json = (await res.json().catch(() => null)) as ApiSuccess<T> | ApiFailure | null;
  if (!res.ok || !json || !json.success) {
    const err = json && !json.success ? json.error : { code: 'NETWORK', message: res.statusText || 'Request failed' };
    throw new ApiError(res.status, err.code, err.message, 'details' in err ? err.details : undefined);
  }
  return json;
}

export const api = {
  get: async <T>(path: string, query?: Query) => (await raw<T>(path, { query })).data,
  list: async <T>(path: string, query?: Query): Promise<Paginated<T>> => {
    const r = await raw<T[]>(path, { query });
    return { items: r.data, meta: r.meta! };
  },
  post: async <T>(path: string, body?: unknown) => (await raw<T>(path, { method: 'POST', body: body ?? {} })).data,
  put: async <T>(path: string, body?: unknown) => (await raw<T>(path, { method: 'PUT', body })).data,
  patch: async <T>(path: string, body?: unknown) => (await raw<T>(path, { method: 'PATCH', body })).data,
  delete: async <T = void>(path: string) => (await raw<T>(path, { method: 'DELETE' })).data,
  raw,
};

/** Authenticated file download (CSV / Excel / PDF exports). */
export async function downloadFile(path: string, query: Query, filename: string) {
  const go = (token: string | null) =>
    fetch(`/api/v1${path}${buildQuery(query)}`, { credentials: 'same-origin', headers: token ? { Authorization: `Bearer ${token}` } : {} });
  let res = await go(useAuthStore.getState().accessToken);
  if (res.status === 401) res = await go(await refreshSession());
  if (!res.ok) {
    const j = (await res.json().catch(() => null)) as ApiFailure | null;
    throw new ApiError(res.status, j?.error.code ?? 'DOWNLOAD_FAILED', j?.error.message ?? 'Download failed');
  }
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

/** Multipart upload to /uploads; returns public URLs. */
export async function uploadFiles(files: File[]): Promise<{ url: string; name: string }[]> {
  const form = new FormData();
  files.forEach((f) => form.append('files', f));
  const go = (token: string | null) =>
    fetch('/api/v1/uploads', { method: 'POST', body: form, credentials: 'same-origin', headers: token ? { Authorization: `Bearer ${token}` } : {} });
  let res = await go(useAuthStore.getState().accessToken);
  if (res.status === 401) res = await go(await refreshSession());
  const json = (await res.json()) as ApiSuccess<{ url: string; name: string }[]> | ApiFailure;
  if (!json.success) throw new ApiError(res.status, json.error.code, json.error.message);
  return json.data;
}
