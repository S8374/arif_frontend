import type { Metadata } from 'next';
import { baseOpenGraph } from '@/config/seo';
import { CatalogListing } from '@/features/catalog/catalog-listing';

const title = 'New Arrivals — Women’s Floral Dress & Modest Wear';
const description = 'Explore newly launched women’s floral dresses, hijabs and modest Islamic wear at Dawatut Sunnah Muslim Shop Bangladesh.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/new-arrivals' },
  openGraph: { ...baseOpenGraph, title, description, url: '/new-arrivals' },
};

export default function Page({ searchParams }: PageProps<'/new-arrivals'>) {
  return <CatalogListing title="New arrivals" description="Fresh drops, just landed." searchParams={searchParams} fixed={{ collection: 'new-arrivals' }} />;
}
