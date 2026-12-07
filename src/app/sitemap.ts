import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { siteConfig } from '@/config/site';
import { getCategoryTree, listProducts } from '@/lib/api/server';
import type { CategoryNode } from '@/types/api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = siteConfig.url;
  const now = new Date();
  const fixed: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/shop`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/new-arrivals`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/best-sellers`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/featured`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/offers`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
  ];
  try {
    const flatten = (nodes: CategoryNode[]): CategoryNode[] => nodes.flatMap((n) => [n, ...flatten(n.children)]);
    const categories: MetadataRoute.Sitemap = flatten(await getCategoryTree()).map((c) => ({
      url: `${base}/category/${c.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    }));
    const products: MetadataRoute.Sitemap = [];
    for (let page = 1; page <= 50; page++) {
      const { items, meta } = await listProducts(`page=${page}&pageSize=60`);
      products.push(
        ...items.map((p) => ({
          url: `${base}/product/${p.slug}`,
          lastModified: now,
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        })),
      );
      if (page >= meta.totalPages) break;
    }
    return [...fixed, ...categories, ...products];
  } catch {
    return fixed;
  }
}
