import Link from 'next/link';
import Image from 'next/image';
import { ChevronDown, PackageCheck, Search, Sparkles } from 'lucide-react';
import { getCategoryTree, getLayout } from '@/lib/api/server';
import { HeaderActions } from './header-actions';
import { MobileNav } from './mobile-nav';

export async function SiteHeader() {
  const [layout, categories] = await Promise.all([getLayout(), getCategoryTree()]);
  const s = layout.settings;
  const bar = s['announcement.bar'];
  const menu = layout.menus.main ?? [];
  const siteName = s['general.siteName'] || 'Dawatut Sunnah';
  const logoUrl = s['general.logoUrl'] || '/logo.png';

  return (
    <>
      {bar?.enabled && bar.text && (
        <div className="bg-[#0F3D2E] px-4 py-2 text-center text-[11px] font-medium tracking-wide text-[#FAF6EC] sm:text-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            <Sparkles className="hidden size-3.5 text-[#D8B467] sm:inline" />
            {bar.link ? (
              <Link href={bar.link} className="underline-offset-4 hover:underline">
                {bar.text}
              </Link>
            ) : (
              <span>{bar.text}</span>
            )}
          </div>
        </div>
      )}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 shadow-[0_1px_12px_-4px_rgba(15,61,46,0.08)] backdrop-blur supports-[backdrop-filter]:bg-background/85">
        {/* Top Row: Brand, Searchbar, Actions */}
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-1.5 px-2.5 sm:h-16 sm:gap-5 sm:px-6 md:h-[4.5rem]">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <MobileNav categories={categories} menu={menu} siteName={siteName} logoUrl={logoUrl} />
            <Link href="/" className="group flex min-w-0 items-center gap-2 sm:gap-3" aria-label={`${siteName} home`}>
              <div className="relative size-8 shrink-0 overflow-hidden rounded-lg border border-[#0F3D2E]/15 bg-white shadow-sm transition-transform duration-300 group-hover:scale-105 sm:size-11 sm:rounded-xl">
                <Image
                  src={logoUrl}
                  alt={siteName}
                  fill
                  sizes="48px"
                  className="object-contain p-0.5"
                  priority
                  unoptimized
                />
              </div>
              <div className="min-w-0">
                <span className="block whitespace-nowrap font-serif text-[17px] font-bold leading-none tracking-tight text-[#0F3D2E] select-none sm:text-2xl">
                  {siteName}
                </span>
                <span className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground sm:block">
                  Modest Fashion &amp; Lifestyle
                </span>
              </div>
            </Link>
          </div>

          <form action="/search" className="hidden max-w-lg flex-1 md:block" role="search">
            <label className="relative flex items-center">
              <span className="sr-only">Search products</span>
              <Search className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
              <input
                name="q"
                type="search"
                placeholder="Search abayas, shawls, dresses, kurtis..."
                className="h-10 w-full rounded-full border border-border/90 bg-secondary/50 pl-10 pr-24 text-sm text-foreground placeholder:text-muted-foreground/80 outline-none transition focus:border-[#0F3D2E]/50 focus:bg-background focus:ring-4 focus:ring-[#0F3D2E]/10"
              />
              <button
                type="submit"
                className="absolute right-1.5 h-7 rounded-full bg-[#0F3D2E] px-3.5 text-xs font-medium tracking-wide text-[#FAF6EC] transition hover:bg-[#0B2E22]"
              >
                Search
              </button>
            </label>
          </form>

          <HeaderActions />
        </div>

        {/* Mobile Search Strip */}
        <div className="border-t border-border/50 px-3 py-2 md:hidden">
          <form action="/search" role="search">
            <label className="relative flex items-center">
              <span className="sr-only">Search products</span>
              <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
              <input
                name="q"
                type="search"
                placeholder="Search abayas, shawls..."
                className="h-9 w-full rounded-full border border-border/80 bg-secondary/45 pl-9 pr-16 text-sm outline-none transition focus:border-[#0F3D2E]/50 focus:bg-background focus:ring-2 focus:ring-[#0F3D2E]/15"
              />
              <button
                type="submit"
                className="absolute right-1 h-7 rounded-full bg-[#0F3D2E] px-3 text-xs font-medium text-[#FAF6EC]"
              >
                Search
              </button>
            </label>
          </form>
        </div>

        {/* Desktop Category & Navigation Bar */}
        <div className="hidden border-t border-border/50 bg-background/80 lg:block">
          <div className="mx-auto flex h-11 max-w-7xl items-center justify-between gap-6 px-6">
            <nav className="flex h-full items-center gap-7 text-[13px] font-medium" aria-label="Main">
              {categories.slice(0, 5).map((c) => (
                <div key={c.id} className="group relative flex h-full items-center">
                  <Link
                    href={`/category/${c.slug}`}
                    className="relative inline-flex items-center gap-1 py-2 text-foreground/85 transition hover:text-[#0F3D2E] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:scale-x-0 after:bg-[#0F3D2E] after:transition-transform group-hover:after:scale-x-100"
                  >
                    <span>{c.name}</span>
                    {c.children.length > 0 && <ChevronDown className="size-3.5 opacity-60 transition-transform group-hover:rotate-180" />}
                  </Link>
                  {c.children.length > 0 && (
                    <div className="invisible absolute left-0 top-full w-[min(90vw,640px)] rounded-b-xl border border-t-0 border-border/80 bg-background p-6 opacity-0 shadow-xl transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      <div className="grid grid-cols-3 gap-x-6 gap-y-5">
                        {c.children.map((sub) => (
                          <div key={sub.id} className="space-y-2">
                            <Link href={`/category/${sub.slug}`} className="text-sm font-semibold text-[#0F3D2E] hover:underline">
                              {sub.name}
                            </Link>
                            {sub.children.map((leaf) => (
                              <Link key={leaf.id} href={`/category/${leaf.slug}`} className="block text-sm text-muted-foreground hover:text-foreground">
                                {leaf.name}
                              </Link>
                            ))}
                          </div>
                        ))}
                      </div>
                      <Link href={`/category/${c.slug}`} className="mt-6 inline-block text-xs font-semibold uppercase tracking-wider text-[#0F3D2E] underline-offset-4 hover:underline">
                        Shop all {c.name} →
                      </Link>
                    </div>
                  )}
                </div>
              ))}

              {categories.length > 0 && menu.length > 0 && <span className="h-3.5 w-px bg-border" aria-hidden />}

              {menu.map((m) => (
                <Link
                  key={m.id}
                  href={m.url}
                  className="relative py-2 text-muted-foreground transition hover:text-[#0F3D2E] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:scale-x-0 after:bg-[#0F3D2E] after:transition-transform hover:after:scale-x-100"
                >
                  {m.label}
                </Link>
              ))}
            </nav>

            <Link
              href="/track-order"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-[#0F3D2E]"
            >
              <PackageCheck className="size-3.5 text-[#B68D40]" />
              <span>Track Order</span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}

export function SiteHeaderSkeleton() {
  return <div className="h-[9.5rem] border-b" aria-hidden />;
}
