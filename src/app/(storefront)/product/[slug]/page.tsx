import { connection } from 'next/server';
import type { Metadata } from 'next';
import { baseOpenGraph, brandNames, breadcrumbJsonLd } from '@/config/seo';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import sanitizeHtml from 'sanitize-html';
import { getProduct, getRelated, getReviews } from '@/lib/api/server';
import { ProductPurchase } from '@/features/products/product-purchase';
import { ProductRail, ProductGridSkeleton } from '@/components/storefront/product-card';
import { siteConfig } from '@/config/site';
import { formatDate } from '@/lib/format';

export async function generateMetadata({ params }: PageProps<'/product/[slug]'>): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: 'Product not found' };
  const image = p.images[0]?.url;
  const title = p.seo.title || `${p.name} — ${p.category.name}`;
  const description =
    p.seo.description ||
    `Buy ${p.name} online at Dawatut Sunnah Muslim Shop in Bangladesh for ৳${p.sellingPrice}. Nationwide cash on delivery.`;
  return {
    title,
    description,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { ...baseOpenGraph, title, description, url: `/product/${p.slug}`, ...(image ? { images: [image] } : {}) },
    twitter: { card: 'summary_large_image', title, description, images: [image || '/logo.png'] },
  };
}

async function Reviews({ productId }: { productId: string }) {
  await connection();
  const { items, total } = await getReviews(productId);
  return (
    <section className="space-y-6">
      <h2 className="text-xl font-semibold tracking-tight">Reviews {total > 0 && <span className="text-muted-foreground">({total})</span>}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No reviews yet. Customers who receive this product can leave a review from their orders.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {items.map((r) => (
            <article key={r.id} className="space-y-2 rounded-lg border p-5">
              <p className="text-sm" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}<span className="text-muted-foreground/40">{'★'.repeat(5 - r.rating)}</span></p>
              {r.title && <p className="font-medium">{r.title}</p>}
              {r.body && <p className="text-sm text-muted-foreground">{r.body}</p>}
              <p className="text-xs text-muted-foreground">{r.customer.name} · {formatDate(r.createdAt)}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

async function Related({ slug }: { slug: string }) {
  await connection();
  const items = await getRelated(slug);
  if (!items.length) return null;
  return (
    <section className="space-y-6">
      <h2 className="text-xl font-semibold tracking-tight">You may also like</h2>
      <ProductRail products={items.slice(0, 4)} />
    </section>
  );
}

async function Product({ params }: PageProps<'/product/[slug]'>) {
  await connection();
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();
  const inStock = p.variants.some((v) => v.available > 0);
  const crumbs = [
    { name: 'Home', url: '/' },
    ...(p.category.parent ? [{ name: p.category.parent.name, url: `/category/${p.category.parent.slug}` }] : []),
    { name: p.category.name, url: `/category/${p.category.slug}` },
    { name: p.name, url: `/product/${p.slug}` },
  ];
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      sku: p.sku,
      category: p.category.name,
      image: p.images.map((i) => (i.url.startsWith('http') ? i.url : `${siteConfig.url}${i.url}`)),
      description: p.seo.description || `${p.name} available at ${brandNames.primary} Muslim Shop in Bangladesh.`,
      brand: { '@type': 'Brand', name: p.brand?.name || brandNames.primary },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BDT',
        price: p.sellingPrice,
        itemCondition: 'https://schema.org/NewCondition',
        availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        url: `${siteConfig.url}/product/${p.slug}`,
        seller: { '@type': 'Organization', name: brandNames.primary, url: siteConfig.url },
      },
      ...(p.rating.count ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating.average, reviewCount: p.rating.count } } : {}),
    },
    breadcrumbJsonLd(crumbs),
  ];
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>
        {p.category.parent && (
          <>
            <span className="mx-1.5">/</span>
            <Link href={`/category/${p.category.parent.slug}`} className="hover:text-foreground">{p.category.parent.name}</Link>
          </>
        )}
        <span className="mx-1.5">/</span>
        <Link href={`/category/${p.category.slug}`} className="hover:text-foreground">{p.category.name}</Link>
      </nav>
      <ProductPurchase product={p} />
      {p.description && (
        <section className="max-w-3xl space-y-4">
          <h2 className="text-xl font-semibold tracking-tight">Details</h2>
          <div className="prose prose-sm max-w-none text-muted-foreground [&_li]:my-1 [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: sanitizeHtml(p.description) }} />
        </section>
      )}
      <Suspense fallback={null}>
        <Reviews productId={p.id} />
      </Suspense>
      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <Related slug={p.slug} />
      </Suspense>
    </div>
  );
}

export default function ProductPage(props: PageProps<'/product/[slug]'>) {
  return (
    <Suspense fallback={<div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-2"><div className="aspect-[4/5] animate-pulse rounded-lg bg-muted" /><div className="space-y-4"><div className="h-8 w-2/3 animate-pulse rounded bg-muted" /><div className="h-6 w-1/4 animate-pulse rounded bg-muted" /></div></div>}>
      <Product {...props} />
    </Suspense>
  );
}
