"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { SafeImage } from "@/components/ui/SafeImage";

interface CategoryGridProps {
  onSelectCategory?: (category: string) => void;
}

export function CategoryGrid({ onSelectCategory }: CategoryGridProps) {
  const { categories, siteConfig, isBootstrapping } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);

  const visibleCategories = categories.filter(
    (c) => c.isActive !== false && c.showInStrip !== false,
  );

  const getHref = (slug: string) => {
    if (slug === "ladies-bag") return "/#ladies-bag";
    if (slug === "embroidery-borka") return "/#embroidery-borka";
    if (slug === "gown-abaya" || slug === "dubai-abaya") return "/#gown-abaya";
    if (slug === "new-arrival") return "/#new-arrivals";
    return `/#cat-${slug}`;
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    const maxScroll = Math.max(1, scrollWidth - clientWidth);
    const index = Math.round((scrollLeft / maxScroll) * 2);
    setActiveDot(Math.min(2, Math.max(0, index)));
  };

  const scrollToPage = (pageIndex: number) => {
    if (!scrollRef.current) return;
    const { scrollWidth, clientWidth } = scrollRef.current;
    const maxScroll = scrollWidth - clientWidth;
    scrollRef.current.scrollTo({
      left: (maxScroll / 2) * pageIndex,
      behavior: "smooth",
    });
    setActiveDot(pageIndex);
  };

  const scrollByDirection = (direction: -1 | 1) => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    const step = Math.max(220, Math.round(clientWidth * 0.78));
    if (direction === -1 && scrollLeft <= 8) {
      scrollRef.current.scrollTo({
        left: Math.max(0, scrollWidth - clientWidth),
        behavior: "smooth",
      });
    } else if (direction === 1 && scrollLeft + clientWidth >= scrollWidth - 8) {
      scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      scrollRef.current.scrollBy({
        left: direction * step,
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      id="categories"
      className="w-full py-5 sm:py-7 px-3 sm:px-6 scroll-mt-20 transition-colors"
      style={{ backgroundColor: siteConfig.categoryBandColor || "#436658" }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Centered Header in White with Flanking Lines */}
        <div className="flex items-center justify-center gap-3 sm:gap-5 mb-4 sm:mb-5">
          <span className="h-[1px] flex-1 max-w-[80px] sm:max-w-[160px] bg-white/35" />
          <h2 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider text-center whitespace-nowrap">
            {siteConfig.categoryBandTitle || "Shop By Category"}
          </h2>
          <span className="h-[1px] flex-1 max-w-[80px] sm:max-w-[160px] bg-white/35" />
        </div>

        {isBootstrapping && visibleCategories.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white/90 rounded-xl p-2 animate-pulse aspect-[4/4.8]"
              >
                <div className="w-full h-3/4 bg-gray-200 rounded-lg" />
                <div className="h-3 bg-gray-200 rounded mt-3 mx-4" />
              </div>
            ))}
          </div>
        ) : (
          <div className="relative">
            {visibleCategories.length > 2 && (
              <>
                <button
                  type="button"
                  onClick={() => scrollByDirection(-1)}
                  className={`${
                    visibleCategories.length > 6
                      ? "flex"
                      : visibleCategories.length <= 3
                        ? "flex sm:hidden"
                        : "flex lg:hidden"
                  } absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#023F2F] shadow-md items-center justify-center z-20 cursor-pointer transition-all active:scale-95 border border-gray-200/80`}
                  aria-label="Previous categories"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByDirection(1)}
                  className={`${
                    visibleCategories.length > 6
                      ? "flex"
                      : visibleCategories.length <= 3
                        ? "flex sm:hidden"
                        : "flex lg:hidden"
                  } absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#023F2F] shadow-md items-center justify-center z-20 cursor-pointer transition-all active:scale-95 border border-gray-200/80`}
                  aria-label="Next categories"
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </>
            )}

            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className={`grid grid-flow-col auto-cols-[calc(50%-6px)] sm:auto-cols-[calc(33.333%-8px)] ${
                visibleCategories.length === 1
                  ? "sm:grid-flow-row sm:grid-cols-1 sm:overflow-visible max-w-xs mx-auto"
                  : visibleCategories.length === 2
                    ? "sm:grid-flow-row sm:grid-cols-2 sm:overflow-visible max-w-xl mx-auto"
                    : visibleCategories.length === 3
                      ? "sm:grid-flow-row sm:grid-cols-3 sm:overflow-visible max-w-3xl mx-auto"
                      : visibleCategories.length === 4
                        ? "lg:grid-flow-row lg:grid-cols-4 lg:overflow-visible max-w-5xl mx-auto"
                        : visibleCategories.length === 5
                          ? "lg:grid-flow-row lg:grid-cols-5 lg:overflow-visible max-w-6xl mx-auto"
                          : visibleCategories.length === 6
                            ? "lg:grid-flow-row lg:grid-cols-6 lg:overflow-visible"
                            : "lg:auto-cols-[calc(16.666%-10px)] lg:overflow-x-auto"
              } gap-3 sm:gap-4 snap-x snap-mandatory overflow-x-auto no-scrollbar pb-1`}
            >
              {visibleCategories.map((category) => (
                <Link
                  key={category.id}
                  href={getHref(category.slug)}
                  onClick={() =>
                    onSelectCategory && onSelectCategory(category.slug)
                  }
                  className="group snap-start h-full bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 flex flex-col border border-white"
                >
                  <div className="relative w-full aspect-[4/4.2] overflow-hidden bg-[#f4f7f5]">
                    <SafeImage
                      src={category.image}
                      alt={category.name}
                      fill
                      targetWidth={280}
                      imageQuality={76}
                      sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 16vw"
                      className={`object-cover ${
                        category.slug === "ladies-bag"
                          ? "object-center"
                          : "object-top"
                      } group-hover:scale-105 transition-transform duration-300`}
                    />
                  </div>
                  <div className="py-2.5 px-2 text-center bg-white flex-1 flex flex-col items-center justify-center">
                    <span className="text-xs font-bold text-[#141917] group-hover:text-[#023F2F] transition-colors line-clamp-1">
                      {category.name}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Mobile Scroll Pagination Dots matching brand style */}
        <div
          className={`${
            visibleCategories.length <= 3 ? "flex sm:hidden" : "flex lg:hidden"
          } items-center justify-center gap-1.5 mt-3`}
        >
          {[0, 1, 2].map((dot) => (
            <button
              key={dot}
              type="button"
              onClick={() => scrollToPage(dot)}
              className={`h-1.5 rounded-sm transition-all cursor-pointer ${
                activeDot === dot ? "w-5 bg-white" : "w-1.5 bg-white/40"
              }`}
              aria-label={`Category page ${dot + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
