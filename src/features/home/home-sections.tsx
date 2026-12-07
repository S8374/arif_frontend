import Image from 'next/image';
import Link from 'next/link';
import sanitizeHtml from 'sanitize-html';
import { ArrowRight, RefreshCw, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { ProductRail } from '@/components/storefront/product-card';
import { NewsletterForm } from '@/components/storefront/newsletter-form';
import { CategoryTile } from './category-tile';
import { HeroSlider } from './hero-slider';
import type { Banner, HomeSection } from '@/types/api';

const COLLECTION_LINKS: Record<string, string> = { 'new-arrivals': '/new-arrivals', 'best-sellers': '/best-sellers', featured: '/featured', 'on-sale': '/offers' };

const TRUST_HIGHLIGHTS = [
  { icon: Truck, title: 'Cash on Delivery', desc: 'Across all 64 districts' },
  { icon: Sparkles, title: 'Free Dhaka Delivery', desc: 'On orders over ৳2,000' },
  { icon: RefreshCw, title: '7-Day Easy Exchange', desc: 'Hassle-free returns' },
  { icon: ShieldCheck, title: 'Modest Quality', desc: 'Breathable premium fabrics' },
];

function TrustStrip() {
  return (
    <section aria-label="Store highlights" className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-xs sm:gap-4 sm:p-5 lg:grid-cols-4">
        {TRUST_HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-start gap-2.5 rounded-xl px-1 py-1 sm:items-center sm:gap-3 sm:px-2">
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-[#0F3D2E]/8 text-[#0F3D2E] sm:size-10">
              <Icon className="size-4 sm:size-5" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-tight text-foreground sm:text-sm">{title}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground sm:text-xs">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionHeading({ title, subtitle, href }: { title: string | null; subtitle?: string | null; href?: string }) {
  if (!title) return null;
  return (
    <div className="mb-7 flex items-end justify-between gap-4 border-b border-border/60 pb-4">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#0F3D2E] sm:text-3xl">{title}</h2>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-4 py-1.5 text-xs font-semibold tracking-wide text-foreground transition hover:border-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-[#FAF6EC]"
        >
          View all <ArrowRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

function PromoBanners({ banners }: { banners: Banner[] }) {
  if (!banners.length) return null;
  return (
    <div className={`grid gap-5 ${banners.length > 1 ? 'md:grid-cols-2' : ''}`}>
      {banners.slice(0, 2).map((b) => {
        const isGraphicBanner = b.imageUrl.includes('hero.png');
        return (
          <Link
            key={b.id}
            href={b.linkUrl ?? '/shop'}
            className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-border/60 bg-muted shadow-sm"
          >
            <Image
              src={b.imageUrl}
              alt={b.title ?? ''}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-top transition duration-700 group-hover:scale-[1.03]"
            />
            {!isGraphicBanner && (
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-[#082118]/85 via-[#082118]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-7">
                  {b.title && <p className="font-serif text-2xl font-semibold leading-tight tracking-tight">{b.title}</p>}
                  {b.subtitle && <p className="mt-1 line-clamp-2 max-w-md text-xs text-white/85 sm:text-sm">{b.subtitle}</p>}
                  {b.ctaLabel && (
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FAF6EC] px-4 py-1.5 text-xs font-semibold text-[#0F3D2E] shadow-sm transition group-hover:bg-[#D8B467] group-hover:text-[#082118]">
                      {b.ctaLabel}
                      <ArrowRight className="size-3.5" />
                    </span>
                  )}
                </div>
              </>
            )}
          </Link>
        );
      })}
    </div>
  );
}

export function HomeSections({ sections }: { sections: HomeSection[] }) {
  const hasProducts = sections.some((s) => (s.type === 'PRODUCT_CAROUSEL' || s.type === 'COLLECTION') && s.products.length > 0);

  if (!sections.length) {
    return (
      <div className="space-y-16 pb-8 md:space-y-24">
        <section className="mx-auto max-w-7xl px-4 pt-12">
          <div className="rounded-xl border border-dashed border-muted-foreground/25 p-8 text-center sm:p-12">
            <h3 className="text-lg font-medium">New catalog coming soon</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              We are currently preparing our products. Add your items from the admin panel to showcase them here!
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link href="/shop" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                Browse Shop
              </Link>
              <Link href="/admin/products/new" className={buttonVariants({ size: 'sm' })}>
                Add Products
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12 md:space-y-16 md:pb-16">
      {sections.map((s) => {
        switch (s.type) {
          case 'HERO':
            return <HeroSlider key={s.id} banners={s.banners} />;
          case 'PROMO_BANNER':
            return s.banners.length ? (
              <section key={s.id} className="mx-auto max-w-7xl px-4 sm:px-6">
                <PromoBanners banners={s.banners} />
              </section>
            ) : null;
          case 'CATEGORY_GRID': {
            if (!s.categories.length) return null;
            const catCols =
              s.categories.length === 3
                ? 'grid-cols-1 sm:grid-cols-3'
                : s.categories.length <= 4
                  ? 'grid-cols-2 lg:grid-cols-4'
                  : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6';
            return (
              <section key={s.id} className="mx-auto max-w-7xl px-4 sm:px-6">
                <SectionHeading title={s.title} subtitle={s.subtitle} href="/shop" />
                <div className={`grid gap-4 sm:gap-5 ${catCols}`}>
                  {s.categories.map((c) => (
                    <CategoryTile key={c.id} category={c} />
                  ))}
                </div>
              </section>
            );
          }
          case 'PRODUCT_CAROUSEL':
          case 'COLLECTION':
            return s.products.length ? (
              <section key={s.id} className="mx-auto max-w-7xl px-4 sm:px-6">
                <SectionHeading title={s.title} subtitle={s.subtitle} href={COLLECTION_LINKS[s.config.source ?? ''] ?? '/shop'} />
                <ProductRail products={s.products} />
              </section>
            ) : null;
          case 'NEWSLETTER':
            return (
              <div key={s.id} className="space-y-12">
                <TrustStrip />
                {!hasProducts && (
                  <section className="mx-auto max-w-7xl px-4 sm:px-6">
                    <div className="rounded-2xl border border-dashed border-muted-foreground/25 p-8 text-center sm:p-12">
                      <h3 className="text-lg font-medium">New catalog coming soon</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        We are currently preparing our products. Add your items from the admin panel to showcase them here!
                      </p>
                      <div className="mt-4 flex justify-center gap-3">
                        <Link href="/shop" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                          Browse Shop
                        </Link>
                        <Link href="/admin/products/new" className={buttonVariants({ size: 'sm' })}>
                          Add Products
                        </Link>
                      </div>
                    </div>
                  </section>
                )}
                <section className="mx-auto max-w-7xl px-4 sm:px-6">
                  <div className="relative overflow-hidden rounded-3xl bg-[#0F3D2E] px-6 py-12 text-center text-[#FAF6EC] shadow-md md:px-12 md:py-16">
                    <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[#D8B467]/12 blur-3xl" aria-hidden />
                    <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-white/8 blur-3xl" aria-hidden />
                    <div className="relative mx-auto max-w-xl">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E6C77E]">Dawatut Sunnah Club</p>
                      <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                        {s.title ?? 'Join our newsletter'}
                      </h2>
                      {s.subtitle && <p className="mx-auto mt-2.5 max-w-md text-sm text-[#FAF6EC]/80">{s.subtitle}</p>}
                      <div className="mx-auto mt-7 max-w-md">
                        <NewsletterForm dark />
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            );
          case 'RICH_TEXT':
            return s.config.html ? (
              <section key={s.id} className="prose mx-auto max-w-3xl px-4" dangerouslySetInnerHTML={{ __html: sanitizeHtml(s.config.html) }} />
            ) : null;
          default:
            return null;
        }
      })}
    </div>
  );
}
