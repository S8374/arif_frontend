'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';

export interface AdminCategory { id: string; name: string; slug: string; parentId: string | null; sortOrder: number; isActive: boolean; description: string | null; imageUrl: string | null; seoTitle: string | null; seoDescription: string | null; parent: { id: string; name: string } | null; _count: { products: number } }
export interface Attribute { id: string; name: string; slug: string; values: { id: string; value: string; slug: string; swatch: string | null }[] }
export interface Brand { id: string; name: string; slug: string; isActive: boolean }

export const useAdminCategories = () => useQuery({ queryKey: ['admin-categories'], queryFn: () => api.get<AdminCategory[]>('/categories/admin') });
export const useAttributes = () => useQuery({ queryKey: ['attributes'], queryFn: () => api.get<Attribute[]>('/categories/attributes') });
export const useBrands = () => useQuery({ queryKey: ['brands'], queryFn: () => api.get<Brand[]>('/categories/brands') });

/** "Men › T-Shirts" style labels for selects. */
export function categoryOptions(cats: AdminCategory[] = []) {
  const byId = new Map(cats.map((c) => [c.id, c]));
  const label = (c: AdminCategory): string => (c.parentId && byId.get(c.parentId) ? `${label(byId.get(c.parentId)!)} › ${c.name}` : c.name);
  return cats.map((c) => ({ id: c.id, label: label(c) })).sort((a, b) => a.label.localeCompare(b.label));
}
