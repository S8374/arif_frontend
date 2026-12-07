'use client';

import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { ProductEditor, type ProductFormValue } from '@/features/admin/products/product-editor';

interface AdminProduct {
  name: string; slug: string; sku: string; shortDescription: string | null; description: string | null; categoryId: string; brandId: string | null;
  regularPrice: string; sellingPrice: string; status: ProductFormValue['status']; isFeatured: boolean; isNewArrival: boolean; isBestSeller: boolean; tags: string[];
  seoTitle: string | null; seoDescription: string | null;
  images: { url: string; alt: string | null; attributeValueId: string | null }[];
  variants: { id: string; sku: string; price: string | null; costPrice: string; isActive: boolean; lowStockThreshold: number; attributeValues: { attributeValueId: string }[] }[];
}

export default function EditProductPage({ params }: PageProps<'/admin/products/[id]'>) {
  const { id } = use(params);
  const { data, isLoading, error } = useQuery({ queryKey: ['admin-product', id], queryFn: () => api.get<AdminProduct>(`/products/admin/${id}`) });
  if (error) return <p className="text-sm text-destructive">Product not found.</p>;
  if (isLoading || !data) return <div className="h-96 animate-pulse rounded-lg bg-muted" />;
  const initial: ProductFormValue = {
    name: data.name, slug: data.slug, sku: data.sku, shortDescription: data.shortDescription ?? '', description: data.description ?? '', categoryId: data.categoryId, brandId: data.brandId ?? '',
    regularPrice: String(data.regularPrice), sellingPrice: String(data.sellingPrice), status: data.status, isFeatured: data.isFeatured, isNewArrival: data.isNewArrival, isBestSeller: data.isBestSeller,
    tags: data.tags.join(', '), seoTitle: data.seoTitle ?? '', seoDescription: data.seoDescription ?? '', images: data.images,
    variants: data.variants.map((v) => ({ id: v.id, sku: v.sku, price: v.price ? String(v.price) : '', costPrice: String(v.costPrice), attributeValueIds: v.attributeValues.map((a) => a.attributeValueId), isActive: v.isActive, lowStockThreshold: v.lowStockThreshold })),
  };
  return <ProductEditor key={id} id={id} initial={initial} />;
}
