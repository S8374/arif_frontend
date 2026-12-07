'use client';

import { Heart } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/api/client';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';

export function useWishlistIds() {
  const user = useAuthStore((s) => s.user);
  return useQuery({ queryKey: ['wishlist-ids'], queryFn: () => api.get<string[]>('/wishlist/ids'), enabled: !!user?.customerId, staleTime: 60_000 });
}

export function WishlistButton({ productId, className }: { productId: string; className?: string }) {
  const user = useAuthStore((s) => s.user);
  const { data: ids } = useWishlistIds();
  const qc = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const active = ids?.includes(productId) ?? false;

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user?.customerId) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    qc.setQueryData<string[]>(['wishlist-ids'], (prev = []) => (active ? prev.filter((x) => x !== productId) : [...prev, productId]));
    try {
      if (active) await api.delete(`/wishlist/${productId}`);
      else await api.put(`/wishlist/${productId}`);
      void qc.invalidateQueries({ queryKey: ['wishlist'] });
    } catch {
      toast.error('Could not update your wishlist');
      void qc.invalidateQueries({ queryKey: ['wishlist-ids'] });
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={active}
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      className={cn('grid size-9 place-items-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur transition hover:scale-105', className)}
    >
      <Heart className={cn('size-4', active && 'fill-foreground')} />
    </button>
  );
}
