import type { Metadata } from 'next';
import { baseOpenGraph } from '@/config/seo';
import { CatalogListing } from '@/features/catalog/catalog-listing';

const title = 'Shop All — Muslim Shop & Women’s Floral Dress';
const description = 'Browse modest women’s floral dresses, hijabs, shawls, kurtis and Islamic clothing at Dawatut Sunnah Muslim Shop in Bangladesh.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/shop' },
  openGraph: { ...baseOpenGraph, title, description, url: '/shop' },
};

export default function ShopPage({ searchParams }: PageProps<'/shop'>) {
  return <CatalogListing title="Shop all" searchParams={searchParams} breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Shop', href: '/shop' }]} />;
}
