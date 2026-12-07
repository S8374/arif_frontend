/** Allowed listing parameters (anything else in the URL is ignored). */
export const LISTING_KEYS = ['page', 'sort', 'sizes', 'colors', 'minPrice', 'maxPrice', 'search', 'category', 'collection', 'brand'] as const;

export type SearchParams = Record<string, string | string[] | undefined>;

export const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Best selling' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
] as const;

/** Builds the API query: URL params (allow-listed) merged under fixed page params. */
export function buildListingQuery(sp: SearchParams, fixed: Record<string, string> = {}) {
  const q = new URLSearchParams();
  for (const k of LISTING_KEYS) {
    const v = sp[k === 'search' ? 'q' : k] ?? sp[k];
    const val = Array.isArray(v) ? v[0] : v;
    if (val) q.set(k, val);
  }
  for (const [k, v] of Object.entries(fixed)) q.set(k, v);
  q.set('pageSize', '24');
  q.sort();
  return q.toString();
}
