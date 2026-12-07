import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Search } from 'lucide-react';
import { CatalogListing } from '@/features/catalog/catalog-listing';

export const metadata: Metadata = { title: 'Search', robots: { index: false } };

async function SearchResults({ searchParams }: { searchParams: PageProps<'/search'>['searchParams'] }) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  return (
    <>
      <form action="/search" className="mx-auto max-w-7xl px-4 pt-8" role="search">
        <label className="relative flex max-w-xl items-center">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute left-4 size-4 text-muted-foreground" />
          <input
            name="q"
            defaultValue={q}
            type="search"
            autoFocus={!q}
            placeholder="Search abayas, shawls, dresses, kurtis..."
            className="h-12 w-full rounded-full border border-border/90 bg-secondary/40 pl-11 pr-24 text-sm outline-none transition focus:border-[#0F3D2E]/50 focus:bg-background focus:ring-4 focus:ring-[#0F3D2E]/10"
          />
          <button
            type="submit"
            className="absolute right-1.5 h-9 rounded-full bg-[#0F3D2E] px-5 text-xs font-semibold tracking-wide text-[#FAF6EC] transition hover:bg-[#0B2E22]"
          >
            Search
          </button>
        </label>
      </form>
      {q ? (
        <CatalogListing title={`Results for “${q}”`} searchParams={searchParams} fixed={{ search: q }} />
      ) : (
        <p className="mx-auto max-w-7xl px-4 py-12 text-muted-foreground">Type a product name, category or style.</p>
      )}
    </>
  );
}

export default function SearchPage({ searchParams }: PageProps<'/search'>) {
  return (
    <Suspense>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}
