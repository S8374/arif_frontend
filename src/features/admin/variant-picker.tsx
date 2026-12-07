'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api/client';

export interface VariantOption { variantId: string; sku: string; productName: string; variantName: string; costPrice: string; available: number; onHand: number }

/** Search-as-you-type variant picker (by product name or SKU). */
export function VariantPicker({ onPick, placeholder = 'Search product or SKU…' }: { onPick: (v: VariantOption) => void; placeholder?: string }) {
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 250);
    return () => clearTimeout(t);
  }, [q]);
  const { data } = useQuery({ queryKey: ['variant-search', debounced], queryFn: () => api.list<VariantOption>('/inventory/levels', { search: debounced, pageSize: 10 }), enabled: debounced.length >= 2 });
  return (
    <div className="relative">
      <Input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} placeholder={placeholder} aria-label="Find variant" />
      {open && debounced.length >= 2 && (
        <ul className="absolute z-50 mt-1 max-h-72 w-full overflow-y-auto rounded-md border bg-popover shadow-md" role="listbox">
          {data?.items.map((v) => (
            <li key={v.variantId}>
              <button type="button" className="w-full px-3 py-2 text-left text-sm hover:bg-muted" onMouseDown={(e) => e.preventDefault()} onClick={() => { onPick(v); setQ(''); setOpen(false); }}>
                {v.productName} <span className="text-muted-foreground">· {v.variantName}</span>
                <span className="block text-xs text-muted-foreground">{v.sku} · {v.available} available</span>
              </button>
            </li>
          ))}
          {data && !data.items.length && <li className="px-3 py-2 text-sm text-muted-foreground">No matches</li>}
        </ul>
      )}
    </div>
  );
}
