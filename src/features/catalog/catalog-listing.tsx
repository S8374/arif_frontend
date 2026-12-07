import { connection } from 'next/server';
import Link from 'next/link';
import { Suspense } from 'react';
import { SlidersHorizontal, SearchX } from 'lucide-react';
import { getFacets, listProducts } from '@/lib/api/server';
import { ProductGrid, ProductGridSkeleton } from '@/components/storefront/product-card';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { buildListingQuery, type SearchParams } from './catalog-query';
import { CatalogFilters, SortSelect } from './catalog-filters';

interface Props {
  title: string;
  description?: string | null;
  searchParams: Promise<SearchParams>;
  fixed?: Record<string, string>;
  breadcrumb?: { label: string; href: string }[];
}

/** Shared listing page: shop, categories, collections and search. */
export function CatalogListing({ title, description, searchParams, fixed, breadcrumb }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
      {breadcrumb && (
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted-foreground">
          {breadcrumb.map((b, i) => (
            <span key={b.href}>
              {i > 0 && <span className="mx-1.5">/</span>}
              <Link href={b.href} className="hover:text-foreground">
                {b.label}
              </Link>
            </span>
          ))}
        </nav>
      )}
      <div className="mb-8 max-w-2xl space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <Suspense fallback={<div className="hidden lg:block" />}>
          <FiltersLoader />
        </Suspense>
        <Suspense fallback={<ProductGridSkeleton />}>
          <Results searchParams={searchParams} fixed={fixed} />
        </Suspense>
      </div>
    </div>
  );
}

async function FiltersLoader() {
  await connection();
  const facets = await getFacets();
  return <CatalogFilters facets={facets} />;
}

async function Results({ searchParams, fixed }: { searchParams: Promise<SearchParams>; fixed?: Record<string, string> }) {
  await connection();
  const sp = await searchParams;
  const query = buildListingQuery(sp, fixed);
  const { items, meta } = await listProducts(query);
  const page = meta.page;

  const hrefFor = (p: number) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === 'string' && k !== 'page') next.set(k, v);
    if (p > 1) next.set('page', String(p));
    const s = next.toString();
    return s ? `?${s}` : '?';
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {meta.total} {meta.total === 1 ? 'product' : 'products'}
        </p>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 text-xs text-muted-foreground lg:hidden">
            <SlidersHorizontal className="size-3.5" />
          </span>
          <SortSelect />
        </div>
      </div>
      {items.length === 0 ? (
        <EmptyState icon={SearchX} title="No products found" description="Try removing some filters or searching for something else." action={<Link href="?" className="text-sm underline underline-offset-4">Clear filters</Link>} />
      ) : (
        <ProductGrid products={items} />
      )}
      {meta.totalPages > 1 && (
        <nav className="mt-12 flex items-center justify-center gap-1" aria-label="Pagination">
          {page > 1 && (
            <Link href={hrefFor(page - 1)} className="rounded-md px-3 py-2 text-sm hover:bg-muted">
              Previous
            </Link>
          )}
          {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === meta.totalPages || Math.abs(p - page) <= 1)
            .map((p, i, arr) => (
              <span key={p} className="flex items-center">
                {i > 0 && arr[i - 1]! < p - 1 && <span className="px-1 text-muted-foreground">…</span>}
                <Link href={hrefFor(p)} aria-current={p === page ? 'page' : undefined} className={cn('grid size-9 place-items-center rounded-md text-sm', p === page ? 'bg-foreground text-background' : 'hover:bg-muted')}>
                  {p}
                </Link>
              </span>
            ))}
          {page < meta.totalPages && (
            <Link href={hrefFor(page + 1)} className="rounded-md px-3 py-2 text-sm hover:bg-muted">
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
