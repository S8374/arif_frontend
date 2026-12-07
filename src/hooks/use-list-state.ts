'use client';

import { useEffect, useState } from 'react';

/** Page / search (debounced) / filter state for admin lists. */
export function useListState<F extends Record<string, string>>(initialFilters: F = {} as F, pageSize = 20) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<F>(initialFilters);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  return {
    page,
    setPage,
    searchInput,
    setSearchInput,
    filters,
    setFilter: (k: keyof F, v: string) => {
      setFilters((f) => ({ ...f, [k]: v }));
      setPage(1);
    },
    query: { page, pageSize, search: search || undefined, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) },
  };
}
