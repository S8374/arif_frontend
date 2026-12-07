'use client';

import Link from 'next/link';
import { Menu } from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { CategoryNode, MenuItem } from '@/types/api';

export function MobileNav({ categories, menu, siteName, logoUrl }: { categories: CategoryNode[]; menu: MenuItem[]; siteName: string; logoUrl?: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="grid size-9 place-items-center rounded-full hover:bg-muted lg:hidden" aria-label="Open menu">
        <Menu className="size-5" strokeWidth={1.6} />
      </SheetTrigger>
      <SheetContent side="left" className="w-80 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            <Link href="/" onClick={close} className="flex items-center gap-2.5">
              <div className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/20 shadow-sm">
                <Image src={logoUrl || '/logo.png'} alt={siteName} fill sizes="36px" className="object-contain p-0.5" priority unoptimized />
              </div>
              <span className="text-lg font-serif font-bold tracking-tight text-foreground">
                {siteName || 'Dawatut Sunnah'}
              </span>
            </Link>
          </SheetTitle>
        </SheetHeader>
        <nav className="px-4 pb-8" aria-label="Mobile">
          <Accordion>
            {categories.map((c) =>
              c.children.length ? (
                <AccordionItem key={c.id} value={c.id}>
                  <AccordionTrigger>{c.name}</AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-col gap-3 pl-2">
                      <Link href={`/category/${c.slug}`} onClick={close} className="text-sm font-medium">
                        All {c.name}
                      </Link>
                      {c.children.map((s) => (
                        <Link key={s.id} href={`/category/${s.slug}`} onClick={close} className="text-sm text-muted-foreground">
                          {s.name}
                        </Link>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ) : (
                <Link key={c.id} href={`/category/${c.slug}`} onClick={close} className="block border-b py-3 text-sm font-medium">
                  {c.name}
                </Link>
              ),
            )}
          </Accordion>
          <div className="mt-4 flex flex-col gap-3">
            {menu.map((m) => (
              <Link key={m.id} href={m.url} onClick={close} className="text-sm">
                {m.label}
              </Link>
            ))}
            <Link href="/track-order" onClick={close} className="text-sm">
              Track order
            </Link>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
