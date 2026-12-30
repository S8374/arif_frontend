"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Clock, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { SafeImage } from "@/components/ui/SafeImage";
import { SlideItem } from "@/types/ecommerce";

function SlideDestinationLink({
  href,
  className,
  style,
  children,
}: {
  href: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const safeHref = (href || "/#new-arrivals").trim() || "/#new-arrivals";
  if (/^https?:\/\//i.test(safeHref)) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noreferrer"
        className={className}
        style={style}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={safeHref} className={className} style={style}>
      {children}
    </Link>
  );
}

export function HeroSlider() {
  const {
    heroSlides,
    siteConfig,
    sections,
    categories,
    products,
    isBootstrapping,
  } = useStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const activeSlides = heroSlides.filter((s) => s.isActive !== false);
  const safeIdx =
    activeSlides.length > 0 ? currentSlide % activeSlides.length : 0;

  const nextSlide = useCallback(() => {
    if (activeSlides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const prevSlide = () => {
    if (activeSlides.length === 0) return;
    setCurrentSlide(
      (prev) => (prev - 1 + activeSlides.length) % activeSlides.length,
    );
  };

  useEffect(() => {
    if (isHovered || activeSlides.length <= 1) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 5500);
    return () => clearInterval(interval);
  }, [isHovered, activeSlides.length, nextSlide]);

  const resolveButtonLabel = (slide: SlideItem): string => {
    const rawText = (slide.buttonText || "").trim();
    if (rawText && rawText.toUpperCase() !== "AUTO") return rawText;

    const href = slide.buttonLink || "";
    const matchedSection = sections.find(
      (sec) => href.includes(`#${sec.key}`) || href === sec.key,
    );
    if (matchedSection) return `Shop ${matchedSection.title}`;

    const matchedCat = categories.find(
      (cat) =>
        href.includes(`category=${cat.slug}`) || href.includes(`#${cat.slug}`),
    );
    if (matchedCat) return `Explore ${matchedCat.name}`;

    const matchedProd = products.find(
      (prod) => href === `/product/${prod.slug}` || href === `/product/${prod.id}`,
    );
    if (matchedProd) return `Shop ${matchedProd.name.split(" ").slice(0, 3).join(" ")}`;

    return "Shop Collection";
  };

  if (isBootstrapping && activeSlides.length === 0) {
    return (
      <section className="w-full bg-gradient-to-r from-[#f8f5ef] via-white to-[#eef5f2] border-b border-gray-200/70">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 grid grid-cols-12 gap-4 items-center animate-pulse">
          <div className="col-span-5 sm:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`${i === 2 ? "hidden sm:block" : "block"} rounded-xl bg-gray-200 aspect-[3/4.3]`}
              />
            ))}
          </div>
          <div className="col-span-7 sm:col-span-6 flex flex-col items-center space-y-3">
            <div className="h-5 w-32 bg-gray-200 rounded" />
            <div className="h-10 w-44 bg-gray-200 rounded" />
            <div className="h-6 w-56 bg-gray-200 rounded" />
            <div className="h-10 w-36 bg-gray-200 rounded-lg" />
          </div>
        </div>
      </section>
    );
  }

  if (activeSlides.length === 0) return null;

  const slide = activeSlides[safeIdx];
  const isImageOnly = slide.layoutMode === "image_only";
  const primaryImage = slide.imageUrl || slide.image || "";
  const models =
    slide.showcaseImages && slide.showcaseImages.length > 0
      ? slide.showcaseImages
      : [primaryImage, primaryImage, primaryImage];

  const brandName = (siteConfig.brandName || "SMRI Atelier").trim();
  const [firstWord, ...rest] = brandName.split(/\s+/);
  const logoSrc = siteConfig.logoUrl?.trim() || "/brand-logo.png";

  return (
    <section
      className={`relative w-full bg-gradient-to-r ${
        slide.bgGradient || "from-[#f8f5ef] via-[#ffffff] to-[#eef5f2]"
      } border-b border-gray-200/70 overflow-hidden transition-colors duration-300`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {isImageOnly ? (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5 relative z-10">
          <SlideDestinationLink
            href={slide.buttonLink || "/#new-arrivals"}
            className="block relative w-full aspect-[16/8] sm:aspect-[16/6] lg:aspect-[16/5] max-h-[430px] rounded-2xl overflow-hidden shadow-md border border-white/80 group bg-[#eef4f1]"
          >
            <SafeImage
              src={primaryImage}
              alt={slide.title || "Promotional Banner"}
              fill
              priority={safeIdx === 0}
              targetWidth={1080}
              imageQuality={80}
              sizes="(max-width: 768px) 100vw, 1280px"
              className="object-cover object-center group-hover:scale-[1.02] transition-transform duration-300 ease-out"
            />
          </SlideDestinationLink>
        </div>
      ) : (
        <>
          <div className="absolute inset-0 pointer-events-none opacity-25 bg-[radial-gradient(#CD9D3B_0.8px,transparent_0.8px)] [background-size:24px_24px]" />

          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 relative z-10">
            <div className="grid grid-cols-12 gap-3 sm:gap-6 lg:gap-8 items-center">
              {/* LEFT: Showcase Frames */}
              <div className="col-span-5 sm:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-3 items-end">
                {models.slice(0, 3).map((imgSrc, idx) => (
                  <div
                    key={`${slide.id}-model-${idx}`}
                    className={`${
                      idx === 2 ? "hidden sm:block" : "block"
                    } relative overflow-hidden rounded-lg sm:rounded-xl border-2 border-white shadow-md bg-[#eef4f1] aspect-[3/4.3] ${
                      idx === 1 ? "sm:-mt-2 shadow-lg z-10" : ""
                    }`}
                  >
                    <SafeImage
                      src={imgSrc}
                      alt={`${slide.title || brandName} showcase ${idx + 1}`}
                      fill
                      priority={safeIdx === 0 && idx < 2}
                      targetWidth={idx === 1 ? 520 : 420}
                      imageQuality={78}
                      sizes="(max-width: 640px) 22vw, 18vw"
                      className={`object-cover ${
                        slide.imagePosition || "object-top"
                      } hover:scale-105 transition-transform duration-300 ease-out`}
                    />
                  </div>
                ))}
              </div>

              {/* RIGHT: Editorial Text & Destination Button */}
              <div className="col-span-7 sm:col-span-6 flex flex-col items-center text-center space-y-1.5 sm:space-y-3 px-1 sm:px-4">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="relative w-7 h-5 sm:w-9 sm:h-7">
                    <Image
                      src={logoSrc}
                      alt={brandName}
                      fill
                      sizes="40px"
                      unoptimized={
                        logoSrc.startsWith("data:") || logoSrc.startsWith("http")
                      }
                      className="object-contain"
                    />
                  </div>
                  <span
                    className="font-display font-bold text-xs sm:text-base tracking-wide"
                    style={{ color: siteConfig.primaryColor || "#023F2F" }}
                  >
                    {firstWord}{" "}
                    {rest.length > 0 && (
                      <span
                        style={{ color: siteConfig.accentColor || "#CD9D3B" }}
                      >
                        {rest.join(" ")}
                      </span>
                    )}
                  </span>
                </div>

                {(slide.badge || slide.discountHighlight || slide.subtitle) && (
                  <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
                    {slide.badge && (
                      <span
                        className="-rotate-3 text-white font-bold text-[10px] sm:text-base px-2 sm:px-3 py-0.5 sm:py-1 rounded shadow-xs"
                        style={{
                          backgroundColor: siteConfig.primaryColor || "#023F2F",
                        }}
                      >
                        {slide.badge}
                      </span>
                    )}
                    {slide.discountHighlight && (
                      <span
                        className="text-2xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none"
                        style={{
                          color: siteConfig.primaryColor || "#023F2F",
                        }}
                      >
                        {slide.discountHighlight}
                      </span>
                    )}
                    {slide.subtitle && (
                      <span
                        className="text-white font-bold text-[10px] sm:text-base px-2 sm:px-3 py-0.5 sm:py-1 rounded shadow-xs"
                        style={{
                          backgroundColor: siteConfig.accentColor || "#CD9D3B",
                        }}
                      >
                        {slide.subtitle}
                      </span>
                    )}
                  </div>
                )}

                {slide.title && (
                  <h1 className="font-display text-base sm:text-2xl lg:text-3xl font-bold text-[#141917] leading-tight">
                    {slide.title}
                  </h1>
                )}

                {slide.durationBadge && (
                  <div
                    className="inline-flex items-center gap-1.5 text-white px-2.5 sm:px-4 py-1 rounded-lg text-[10px] sm:text-xs font-semibold shadow-xs"
                    style={{
                      backgroundColor: siteConfig.primaryColor || "#023F2F",
                    }}
                  >
                    <Clock
                      className="w-3 h-3 sm:w-3.5 sm:h-3.5"
                      style={{ color: siteConfig.accentColor || "#CD9D3B" }}
                    />
                    <span>{slide.durationBadge}</span>
                  </div>
                )}

                {slide.description && (
                  <p className="hidden sm:block text-xs sm:text-sm text-gray-600 font-medium max-w-md leading-relaxed line-clamp-2">
                    {slide.description}
                  </p>
                )}

                <div className="pt-0.5 sm:pt-1">
                  <SlideDestinationLink
                    href={slide.buttonLink || "/#new-arrivals"}
                    className="h-8 sm:h-10 px-4 sm:px-6 inline-flex items-center justify-center gap-1.5 text-white font-semibold text-[11px] sm:text-xs rounded-lg shadow-sm transition-transform active:scale-95 hover:opacity-95"
                    style={{
                      backgroundColor: siteConfig.primaryColor || "#023F2F",
                    }}
                  >
                    <span>{resolveButtonLabel(slide)}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5"
                      style={{ color: siteConfig.accentColor || "#CD9D3B" }}
                    />
                  </SlideDestinationLink>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {activeSlides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            className="flex absolute left-1.5 sm:left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-[#023F2F] shadow-md items-center justify-center z-20 cursor-pointer transition-all active:scale-95 border border-gray-200/80 backdrop-blur-xs"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            className="flex absolute right-1.5 sm:right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-[#023F2F] shadow-md items-center justify-center z-20 cursor-pointer transition-all active:scale-95 border border-gray-200/80 backdrop-blur-xs"
            aria-label="Next slide"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div className="pb-2.5 flex items-center justify-center gap-1.5 relative z-20">
            {activeSlides.map((_, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className="h-1.5 rounded-sm transition-all cursor-pointer"
                style={{
                  width: safeIdx === idx ? "24px" : "8px",
                  backgroundColor:
                    safeIdx === idx
                      ? siteConfig.primaryColor || "#023F2F"
                      : "rgba(2, 63, 47, 0.25)",
                }}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
