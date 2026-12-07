'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import type { Banner } from '@/types/api';

export function HeroSlider({ banners: all }: { banners: Banner[] }) {
  // Slides whose image fails to load are dropped from the rotation.
  const [broken, setBroken] = useState<Set<string>>(() => new Set());
  const banners = all.filter((b) => !broken.has(b.id));
  // Natural width/height keyed by image URL, plus mobile breakpoint.
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [isMobile, setIsMobile] = useState(false);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const total = banners.length;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Keep the index valid if a broken slide was removed.
  const active = total ? current % total : 0;

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goTo = (index: number) => {
    setCurrent(index);
  };

  // Autoplay with pause on hover
  useEffect(() => {
    if (total <= 1 || isPaused) return;

    timerRef.current = setInterval(() => {
      next();
    }, 5500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [total, isPaused, next]);

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0]?.clientX ?? null);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0]?.clientX ?? null);
  };

  const handleTouchEnd = () => {
    if (touchStart === null || touchEnd === null) return;
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;
    if (distance > minSwipeDistance) {
      next();
    } else if (distance < -minSwipeDistance) {
      prev();
    }
  };

  if (!banners.length) return null;

  const activeBanner = banners[active];
  const activeSrc = activeBanner && isMobile && activeBanner.mobileImageUrl ? activeBanner.mobileImageUrl : activeBanner?.imageUrl;
  const activeNaturalRatio = activeSrc ? ratios[activeSrc] : undefined;
  // On desktop, adapt gently to wide banner ratios; on mobile, keep a tall editorial frame so photos cover edge-to-edge.
  const clampedRatio =
    !isMobile && activeNaturalRatio ? Math.min(Math.max(activeNaturalRatio, 1.5), 2.5) : undefined;

  return (
    <section
      aria-label="Featured Promotions"
      className="group relative w-full overflow-hidden bg-muted/40 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides Container: fills mobile & laptop viewports edge-to-edge without blurred top/bottom gaps */}
      <div
        style={clampedRatio ? { aspectRatio: String(clampedRatio) } : undefined}
        className="relative aspect-[4/5] min-h-[360px] max-h-[72svh] sm:aspect-[16/9] sm:min-h-0 sm:max-h-[min(calc(100svh-8rem),640px)] w-full overflow-hidden"
      >
        {banners.map((b, idx) => {
          const isActive = idx === active;
          const src = isMobile && b.mobileImageUrl ? b.mobileImageUrl : b.imageUrl;
          const isGraphicBanner = src.includes('hero.png');
          const hasText = Boolean(b.title?.trim() || b.subtitle?.trim() || b.ctaLabel?.trim());
          const showOverlay = !isGraphicBanner && hasText;
          const fitWhole = isGraphicBanner;

          const onLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
            const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
            if (w && h) {
              const nextRatio = w / h;
              setRatios((r) => (r[src] === nextRatio ? r : { ...r, [src]: nextRatio }));
            }
          };
          const onError = () => setBroken((prev) => new Set(prev).add(b.id));

          return (
            <div
              key={b.id || idx}
              aria-hidden={!isActive}
              className={`absolute inset-0 size-full transition-all duration-700 ease-out ${
                isActive
                  ? 'opacity-100 scale-100 z-10 pointer-events-auto'
                  : 'opacity-0 scale-[1.02] z-0 pointer-events-none'
              }`}
            >
              <Link href={b.linkUrl ?? '/shop'} className="relative block size-full">
                {/* Soft ambient fill behind images shown whole so wide viewports never show harsh bars */}
                {fitWhole && (
                  <Image
                    src={src}
                    alt=""
                    aria-hidden
                    fill
                    sizes="50vw"
                    className="scale-110 object-cover opacity-90 blur-2xl"
                  />
                )}

                <Image
                  src={src}
                  alt={b.title ?? 'Dawatut Sunnah'}
                  fill
                  priority={idx === 0}
                  quality={90}
                  sizes="100vw"
                  onLoad={onLoad}
                  onError={onError}
                  className={
                    fitWhole || isGraphicBanner
                      ? 'object-contain object-center'
                      : 'object-cover object-top transition-transform duration-1000 group-hover:scale-[1.01]'
                  }
                />

                {/* Editorial Overlay — only shown when the banner defines headline, subheading, or CTA */}
                {showOverlay && (
                  <>
                    {/* Vignette Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#082118]/85 via-[#082118]/35 to-transparent sm:bg-gradient-to-r sm:from-[#082118]/80 sm:via-[#082118]/35 sm:to-transparent" />

                    {/* Content Box — horizontal padding always clears navigation arrows */}
                    <div className="absolute inset-0 flex items-end sm:items-center">
                      <div className="mx-auto w-full max-w-7xl px-12 pb-10 sm:px-16 sm:pb-0 lg:px-20">
                        <div className="max-w-md lg:max-w-xl space-y-2 sm:space-y-3.5 lg:space-y-4 text-white">
                          <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-semibold tracking-[0.22em] sm:tracking-[0.26em] uppercase text-[#E6C77E]">
                            <span className="inline-block h-px w-5 bg-[#E6C77E]/80" aria-hidden />
                            Dawatut Sunnah Edit
                          </p>

                          {b.title && (
                            <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-semibold tracking-tight leading-[1.08] text-white drop-shadow-sm">
                              {b.title}
                            </h2>
                          )}

                          {b.subtitle && (
                            <p className="line-clamp-2 text-xs sm:text-sm md:text-base font-normal text-white/90 max-w-sm md:max-w-md drop-shadow-xs">
                              {b.subtitle}
                            </p>
                          )}

                          {(b.ctaLabel || b.title) && (
                            <div className="pt-1 sm:pt-2.5 lg:pt-3">
                              <span className="inline-flex items-center gap-2 rounded-full bg-[#FAF6EC] px-5 py-2 sm:px-6 sm:py-2.5 lg:px-7 lg:py-3 text-[11px] sm:text-xs lg:text-sm font-semibold tracking-wider uppercase text-[#0F3D2E] transition-all duration-300 hover:bg-[#D8B467] hover:text-[#082118] shadow-lg">
                                {b.ctaLabel ?? 'Explore Now'}
                                <ArrowRight className="size-3.5 lg:size-4 transition-transform group-hover:translate-x-1" />
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </Link>
            </div>
          );
        })}
      </div>

      {/* Floating Arrows */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              prev();
            }}
            aria-label="Previous slide"
            className="absolute left-2 sm:left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 grid size-8 sm:size-10 lg:size-11 place-items-center rounded-full bg-black/35 hover:bg-black/65 text-white backdrop-blur-md transition-all duration-200 opacity-85 sm:opacity-75 sm:group-hover:opacity-100 hover:scale-105 active:scale-95 shadow-md"
          >
            <ChevronLeft className="size-4 sm:size-5 lg:size-6" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              next();
            }}
            aria-label="Next slide"
            className="absolute right-2 sm:right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 grid size-8 sm:size-10 lg:size-11 place-items-center rounded-full bg-black/35 hover:bg-black/65 text-white backdrop-blur-md transition-all duration-200 opacity-85 sm:opacity-75 sm:group-hover:opacity-100 hover:scale-105 active:scale-95 shadow-md"
          >
            <ChevronRight className="size-4 sm:size-5 lg:size-6" strokeWidth={2} />
          </button>
        </>
      )}

      {/* Bottom Bar: High-contrast Indicators & Counter */}
      {total > 1 && (
        <div className="absolute inset-x-0 bottom-2.5 sm:bottom-4 lg:bottom-5 z-20 flex items-center justify-center sm:justify-between px-4 sm:px-8 lg:px-12 pointer-events-none">
          {/* Slide Dots / Progress Pills */}
          <div className="flex items-center gap-1.5 sm:gap-2 rounded-full bg-black/30 backdrop-blur-xs px-2.5 py-1.5 pointer-events-auto">
            {banners.map((_, i) => {
              const isCurrent = i === active;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    isCurrent
                      ? 'w-6 sm:w-8 bg-white shadow-sm'
                      : 'w-1.5 sm:w-2 bg-white/50 hover:bg-white/80'
                  }`}
                />
              );
            })}
          </div>

          {/* Slide Counter (e.g. 01 / 04) */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono tracking-widest text-white/95 drop-shadow-sm bg-black/35 backdrop-blur-xs px-3 py-1 rounded-full pointer-events-auto">
            <span className="font-semibold text-white">{String(active + 1).padStart(2, '0')}</span>
            <span className="text-white/55">/</span>
            <span className="text-white/75">{String(total).padStart(2, '0')}</span>
          </div>
        </div>
      )}
    </section>
  );
}

