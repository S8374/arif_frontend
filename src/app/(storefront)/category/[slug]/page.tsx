import { connection } from 'next/server';
import type { Metadata } from 'next';
import { baseOpenGraph, breadcrumbJsonLd } from '@/config/seo';
import { siteConfig } from '@/config/site';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getCategory } from '@/lib/api/server';
import { CatalogListing } from '@/features/catalog/catalog-listing';
import { ProductGridSkeleton } from '@/components/storefront/product-card';

export async function generateMetadata({ params }: PageProps<'/category/[slug]'>): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) return { title: 'Category not found' };
  const title = c.seoTitle ?? `${c.name} — Buy Online in Bangladesh | Muslim Shop`;
  const description =
    c.seoDescription ??
    c.description ??
    `Shop ${c.name} online at Dawatut Sunnah Muslim Shop in Bangladesh. Modest women’s floral dresses, hijabs & Islamic clothing with nationwide cash on delivery.`;
  return {
    title,
    description,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { ...baseOpenGraph, title, description, url: `/category/${slug}`, ...(c.imageUrl ? { images: [c.imageUrl] } : {}) },
    twitter: { card: 'summary_large_image', title, description, images: [c.imageUrl || '/logo.png'] },
  };
}

async function Category({ params, searchParams }: PageProps<'/category/[slug]'>) {
  await connection();
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) notFound();
  const crumbs = [{ label: 'Home', href: '/' }, ...(c.parent ? [{ label: c.parent.name, href: `/category/${c.parent.slug}` }] : []), { label: c.name, href: `/category/${c.slug}` }];
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: c.name,
      description: c.description || `Shop ${c.name} at Dawatut Sunnah Muslim Shop in Bangladesh.`,
      url: `${siteConfig.url}/category/${c.slug}`,
      isPartOf: { '@id': `${siteConfig.url}/#website` },
    },
    breadcrumbJsonLd(crumbs.map((cr) => ({ name: cr.label, url: cr.href }))),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      {c.children.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 pt-6">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {c.children.map((ch) => (
              <Link key={ch.id} href={`/category/${ch.slug}`} className="shrink-0 rounded-full border px-4 py-1.5 text-sm transition hover:border-foreground">
                {ch.name}
              </Link>
            ))}
          </div>
        </div>
      )}
      <CatalogListing title={c.name} description={c.description} searchParams={searchParams} fixed={{ category: c.slug }} breadcrumb={crumbs} />
    </>
  );
}

export default function CategoryPage(props: PageProps<'/category/[slug]'>) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12"><ProductGridSkeleton /></div>}>
      <Category {...props} />
    </Suspense>
  );
}
