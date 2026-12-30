"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product } from "@/types/ecommerce";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";

interface ProductSectionProps {
  id?: string;
  title: string;
  subtitle?: string | null;
  products: Product[];
  initialLimit?: number;
  showViewAll?: boolean;
  viewAllHref?: string;
  isLoading?: boolean;
  prioritizeImages?: boolean;
  onQuickView?: (product: Product) => void;
}

export function ProductSection({
  id,
  title,
  subtitle,
  products,
  initialLimit = 8,
  showViewAll = true,
  viewAllHref,
  isLoading = false,
  prioritizeImages = false,
  onQuickView,
}: ProductSectionProps) {
  const { siteConfig } = useStore();
  const [expanded, setExpanded] = useState(false);

  const visibleProducts = expanded
    ? products
    : products.slice(0, initialLimit);
  const canExpand = showViewAll && products.length > initialLimit;

  if (!isLoading && products.length === 0) return null;

  return (
    <section
      id={id}
      className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 scroll-mt-20"
    >
      <div className="flex flex-col items-center justify-center mb-5 sm:mb-6">
        <div className="w-full flex items-center justify-center gap-3 sm:gap-5">
          <div className="h-[1px] flex-1 max-w-[90px] sm:max-w-[180px] bg-gray-200" />
          <h2
            className="font-display text-lg sm:text-xl md:text-2xl font-bold uppercase tracking-wider text-center whitespace-nowrap"
            style={{ color: siteConfig.primaryColor || "#023F2F" }}
          >
            {title}
          </h2>
          <div className="h-[1px] flex-1 max-w-[90px] sm:max-w-[180px] bg-gray-200" />
        </div>
        {subtitle && (
          <p className="text-xs text-gray-500 mt-1 text-center">{subtitle}</p>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
          {Array.from({ length: Math.min(8, initialLimit) }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-gray-200 rounded-xl p-3 animate-pulse flex flex-col gap-3"
            >
              <div className="aspect-[3/4] bg-gray-200 rounded-lg w-full" />
              <div className="h-4 bg-gray-200 rounded mx-3" />
              <div className="h-4 w-20 bg-gray-200 rounded mx-auto" />
              <div className="h-9 bg-gray-200 rounded-lg w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 items-stretch">
          {visibleProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={Boolean(prioritizeImages && index < 4)}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      )}

      {!isLoading && showViewAll && (canExpand || viewAllHref) && (
        <div className="mt-6 flex justify-center">
          {viewAllHref ? (
            <Link
              href={viewAllHref}
              className="h-9 px-7 rounded-lg border border-[#023F2F] text-[#023F2F] hover:bg-[#023F2F] hover:text-white text-xs font-bold transition-all inline-flex items-center justify-center"
            >
              View All
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="h-9 px-7 rounded-lg border border-[#023F2F] text-[#023F2F] hover:bg-[#023F2F] hover:text-white text-xs font-bold transition-all cursor-pointer inline-flex items-center justify-center"
            >
              {expanded ? "Show Less" : "View All"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
