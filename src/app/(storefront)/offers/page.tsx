import type { Metadata } from 'next';
import { baseOpenGraph } from '@/config/seo';
import { CatalogListing } from '@/features/catalog/catalog-listing';

const title = 'Special Offers — Discounted Women’s Floral Dress & Modest Wear';
const description = 'Save on women’s floral dresses, hijabs and modest wear at Dawatut Sunnah online Muslim shop with cash on delivery across Bangladesh.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/offers' },
  openGraph: { ...baseOpenGraph, title, description, url: '/offers' },
};

export default function Page({ searchParams }: PageProps<'/offers'>) {
  return <CatalogListing title="Offers" description="Great pieces at better prices." searchParams={searchParams} fixed={{ collection: 'on-sale' }} />;
}
