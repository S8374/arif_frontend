'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { api } from '@/lib/api/client';
import { EmptyState } from '@/components/shared/empty-state';
import { buttonVariants } from '@/components/ui/button';
import { ProductCard } from '@/components/storefront/product-card';
import type { ProductCard as Card } from '@/types/api';

export default function WishlistPage() {
  const { data, isLoading } = useQuery({ queryKey: ['wishlist'], queryFn: () => api.get<Card[]>('/wishlist') });
  if (isLoading) return <div className="h-48 animate-pulse rounded-lg bg-muted" />;
  if (!data?.length) return <EmptyState icon={Heart} title="Your wishlist is empty" description="Tap the heart on any product to save it for later." action={<Link href="/shop" className={buttonVariants()}>Browse products</Link>} />;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3">
      {data.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
