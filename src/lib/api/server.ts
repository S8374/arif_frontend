import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { API_URL } from '@/config/site';
import type { ApiFailure, ApiSuccess, CategoryNode, Facets, HomeSection, PageMeta, ProductCard, ProductDetail, SiteLayout } from '@/types/api';
import { ApiError } from './errors';

/**
 * Server-side catalogue loaders. Public, user-independent data is cached
 * across requests with `use cache` and invalidated by tag. Callers render
 * inside <Suspense> after `connection()`, so builds never depend on the API.
 */
async function get<T>(path: string): Promise<{ data: T; meta?: PageMeta }> {
  const res = await fetch(`${API_URL}/api/v1${path}`, { headers: { Accept: 'application/json' } });
  const json = (await res.json().catch(() => null)) as ApiSuccess<T> | ApiFailure | null;
  if (!res.ok || !json?.success) {
    const e = json && !json.success ? json.error : { code: 'UPSTREAM', message: `API ${res.status}` };
    throw new ApiError(res.status, e.code, e.message);
  }
  return { data: json.data, meta: json.meta };
}

export async function getLayout() {
  'use cache';
  cacheLife('minutes');
  cacheTag('layout');
  return (await get<SiteLayout>('/cms/layout')).data;
}

export async function getHome() {
  'use cache';
  cacheLife('minutes');
  cacheTag('home', 'catalog');
  return (await get<HomeSection[]>('/cms/home')).data;
}

export async function getCategoryTree() {
  'use cache';
  cacheLife('minutes');
  cacheTag('categories');
  return (await get<CategoryNode[]>('/categories')).data;
}

export async function getCategory(slug: string) {
  'use cache';
  cacheLife('minutes');
  cacheTag('categories');
  try {
    return (await get<CategoryNode & { seoTitle: string | null; seoDescription: string | null; parent: { name: string; slug: string } | null }>(`/categories/slug/${encodeURIComponent(slug)}`)).data;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function listProducts(query: string) {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalog');
  const r = await get<ProductCard[]>(`/products${query ? `?${query}` : ''}`);
  return { items: r.data, meta: r.meta! };
}

export async function getFacets() {
  'use cache';
  cacheLife('hours');
  cacheTag('catalog');
  return (await get<Facets>('/products/filters')).data;
}

export async function getProduct(slug: string) {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalog', `product:${slug}`);
  try {
    return (await get<ProductDetail>(`/products/slug/${encodeURIComponent(slug)}`)).data;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function getRelated(slug: string) {
  'use cache';
  cacheLife('minutes');
  cacheTag('catalog');
  return (await get<ProductCard[]>(`/products/slug/${encodeURIComponent(slug)}/related`)).data;
}

export async function getPage(slug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag('pages');
  try {
    return (await get<{ title: string; content: string; seoTitle: string | null; seoDescription: string | null; updatedAt: string }>(`/cms/pages/${encodeURIComponent(slug)}`)).data;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function getReviews(productId: string) {
  'use cache';
  cacheLife('minutes');
  cacheTag('reviews');
  const r = await get<{ id: string; rating: number; title: string | null; body: string | null; createdAt: string; customer: { name: string } }[]>(`/reviews/product/${productId}?pageSize=10`);
  return { items: r.data, total: r.meta?.total ?? 0 };
}
