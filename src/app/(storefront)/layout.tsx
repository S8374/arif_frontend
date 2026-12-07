import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { connection } from 'next/server';
import { SiteFooter } from '@/components/storefront/site-footer';
import { SiteHeader, SiteHeaderSkeleton } from '@/components/storefront/site-header';
import { siteConfig } from '@/config/site';

async function Header() {
  await connection();
  try {
    return await SiteHeader();
  } catch {
    // Keep the shop navigable even if the CMS endpoint is briefly unavailable.
    return (
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4">
            <Link href="/" className="flex items-center gap-2.5" aria-label={siteConfig.defaultName}>
              <div className="relative size-10 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted/20 shadow-sm">
                <Image src="/logo.png" alt={siteConfig.defaultName} fill sizes="40px" className="object-contain p-0.5" priority unoptimized />
              </div>
              <span className="text-xl font-serif font-bold tracking-tight text-foreground">
                {siteConfig.defaultName}
              </span>
            </Link>
        </div>
      </header>
    );
  }
}

async function Footer() {
  await connection();
  try {
    return await SiteFooter();
  } catch {
    return null;
  }
}

export default function StorefrontLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <Suspense fallback={<SiteHeaderSkeleton />}>
        <Header />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </>
  );
}
