import { Suspense } from 'react';
import { connection } from 'next/server';
import { getHome, getLayout } from '@/lib/api/server';
import { HomeSections } from '@/features/home/home-sections';
import { ProductGridSkeleton } from '@/components/storefront/product-card';
import type { Metadata } from 'next';
import { baseOpenGraph, defaultSeo, homeJsonLd } from '@/config/seo';
import { SeoIntro } from '@/features/home/seo-intro';

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  try {
    const { settings } = await getLayout();
    const title = settings['seo.defaultTitle'] || defaultSeo.title;
    const description = settings['seo.defaultDescription'] || defaultSeo.description;
    return {
      title: { absolute: title },
      description,
      alternates: { canonical: '/' },
      openGraph: { ...baseOpenGraph, title, description, url: '/' },
      twitter: { card: 'summary_large_image', title, description, images: ['/logo.png'] },
    };
  } catch {
    return {
      title: { absolute: defaultSeo.title },
      description: defaultSeo.description,
      alternates: { canonical: '/' },
      openGraph: { ...baseOpenGraph, title: defaultSeo.title, description: defaultSeo.description, url: '/' },
      twitter: { card: 'summary_large_image', title: defaultSeo.title, description: defaultSeo.description, images: ['/logo.png'] },
    };
  }
}

async function Home() {
  await connection();
  const [sections, layout] = await Promise.all([getHome().catch(() => []), getLayout().catch(() => null)]);
  const s = layout?.settings;
  const sameAs = ((s?.['social.links'] ?? []) as { url: string }[]).map((l) => l.url).filter((u) => /^https?:\/\//.test(u));
  const jsonLd = homeJsonLd({
    logoUrl: s?.['general.logoUrl'] || '/logo.png',
    sameAs,
    description: s?.['seo.defaultDescription'] || defaultSeo.description,
    email: s?.['contact.email'] || undefined,
    phone: s?.['contact.phone'] || undefined,
    address: s?.['contact.address'] || undefined,
  });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <HomeSections sections={sections} />
      <SeoIntro />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-12">
          <div className="aspect-[3/2] max-h-[75svh] sm:max-h-[min(calc(100svh-6.5rem),640px)] w-full animate-pulse bg-muted" />
          <div className="mx-auto max-w-7xl px-4">
            <ProductGridSkeleton count={4} />
          </div>
        </div>
      }
    >
      <Home />
    </Suspense>
  );
}
