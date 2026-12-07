import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({}), useSearchParams: () => new URLSearchParams() }));

import { safeNext } from '@/features/auth/login-form';
import { buildListingQuery } from '@/features/catalog/catalog-query';
import { formatMoney, humanize } from '@/lib/format';

describe('safeNext (open-redirect protection)', () => {
  it('allows same-site relative paths', () => expect(safeNext('/account/orders', '/x')).toBe('/account/orders'));
  it.each(['https://evil.example', '//evil.example', 'javascript:alert(1)', ''])('rejects %s', (n) => expect(safeNext(n, '/fallback')).toBe('/fallback'));
  it('falls back when missing', () => expect(safeNext(null, '/account')).toBe('/account'));
});

describe('buildListingQuery', () => {
  it('keeps only allow-listed params, maps q→search and lets fixed params win', () => {
    const q = new URLSearchParams(buildListingQuery({ q: 'polo', sizes: 'm,l', evil: 'x', category: 'men' }, { category: 'women' }));
    expect(q.get('search')).toBe('polo');
    expect(q.get('sizes')).toBe('m,l');
    expect(q.get('category')).toBe('women');
    expect(q.has('evil')).toBe(false);
    expect(q.get('pageSize')).toBe('24');
  });
  it('is stable regardless of param order (better cache hits)', () => {
    expect(buildListingQuery({ sort: 'popular', page: '2' })).toBe(buildListingQuery({ page: '2', sort: 'popular' }));
  });
});

describe('formatting', () => {
  it('formats taka without float arithmetic artefacts', () => {
    expect(formatMoney('1250.00')).toBe('৳1,250');
    expect(formatMoney('0.1', { decimals: true })).toBe('৳0.10');
  });
  it('humanizes enum values', () => expect(humanize('READY_TO_SHIP')).toBe('Ready to ship'));
});
