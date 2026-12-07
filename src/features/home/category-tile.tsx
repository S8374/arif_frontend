'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import type { CategoryNode } from '@/types/api';

/** Image-led category tile; hides itself if it has no image or the image fails to load. */
export function CategoryTile({ category: c }: { category: CategoryNode }) {
  const [broken, setBroken] = useState(false);
  if (!c.imageUrl || broken) return null;
  return (
    <Link
      href={`/category/${c.slug}`}
      className="group relative block overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        <Image
          src={c.imageUrl}
          alt={c.name}
          fill
          sizes="(min-width: 1024px) 24vw, 48vw"
          onError={() => setBroken(true)}
          className="object-cover object-top transition duration-700 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#082118]/85 via-[#082118]/10 to-transparent transition-opacity group-hover:from-[#082118]/90" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5 text-white sm:p-4">
          <div className="min-w-0">
            <p className="font-serif text-sm font-semibold leading-tight tracking-tight sm:text-xl">{c.name}</p>
            <p className="mt-0.5 hidden text-[11px] font-medium uppercase tracking-[0.16em] text-[#E6C77E] sm:block">Explore Collection</p>
          </div>
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur-xs transition group-hover:bg-[#FAF6EC] group-hover:text-[#0F3D2E] sm:size-8">
            <ArrowUpRight className="size-3.5 sm:size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
