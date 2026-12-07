import type { Metadata } from 'next';
import { baseOpenGraph } from '@/config/seo';
import { CatalogListing } from '@/features/catalog/catalog-listing';

const title = 'Best Sellers — Popular Modest & Floral Dresses';
const description = 'Shop the most-loved women’s floral dresses and modest clothing at Dawatut Sunnah Muslim Shop in Bangladesh.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/best-sellers' },
  openGraph: { ...baseOpenGraph, title, description, url: '/best-sellers' },
};

export default function Page({ searchParams }: PageProps<'/best-sellers'>) {
  return <CatalogListing title="Best sellers" description="Our most-loved pieces." searchParams={searchParams} fixed={{ collection: 'best-sellers' }} />;
}
