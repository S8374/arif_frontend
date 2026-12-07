import type { Metadata } from 'next';
import { baseOpenGraph } from '@/config/seo';
import { CatalogListing } from '@/features/catalog/catalog-listing';

const title = 'Featured — Curated Modest Wear & Floral Dresses';
const description = 'Discover hand-picked women’s floral dresses and modest Islamic fashion at Dawatut Sunnah Muslim Shop in Bangladesh.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/featured' },
  openGraph: { ...baseOpenGraph, title, description, url: '/featured' },
};

export default function Page({ searchParams }: PageProps<'/featured'>) {
  return <CatalogListing title="Featured" description="Hand-picked favourites." searchParams={searchParams} fixed={{ collection: 'featured' }} />;
}
