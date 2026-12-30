"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Eye, ShoppingBag, ShoppingCart, Loader2 } from "lucide-react";
import { Product } from "@/types/ecommerce";
import { useCart } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { SafeImage } from "@/components/ui/SafeImage";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  compact?: boolean;
  priority?: boolean;
}

function ProductCardBase({
  product,
  onQuickView,
  compact = false,
  priority = false,
}: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, setIsOrderDrawerOpen } =
    useCart();
  const { siteConfig } = useStore();
  const [ordering, setOrdering] = useState(false);
  const [addingCart, setAddingCart] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const detailHref = `/product/${product.slug || product.id}`;

  const handleAddToCartOnly = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAddingCart(true);
    try {
      await addToCart(product, 1);
    } finally {
      setAddingCart(false);
    }
  };

  const handleOrderNow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOrdering(true);
    try {
      await addToCart(product, 1);
      setIsOrderDrawerOpen(true);
    } finally {
      setOrdering(false);
    }
  };

  return (
    <div
      className={`group h-full bg-white border border-gray-200/90 hover:border-[#023F2F]/50 rounded-xl flex flex-col justify-between transition-all duration-200 hover:shadow-lg ${
        compact ? "p-2" : "p-2.5 sm:p-3"
      }`}
    >
      <div className="relative w-full">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void toggleWishlist(product.id);
          }}
          className={`absolute top-2 left-2 z-10 w-8 h-8 flex items-center justify-center rounded-lg backdrop-blur-xs transition-all shadow-2xs cursor-pointer ${
            wishlisted
              ? "text-white"
              : "bg-white/90 text-gray-500 hover:text-[#023F2F] hover:bg-white"
          }`}
          style={
            wishlisted
              ? { backgroundColor: siteConfig.primaryColor || "#023F2F" }
              : undefined
          }
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? "fill-white" : ""}`} />
        </button>

        {Boolean(product.discountPercentage) && (
          <span
            className="absolute top-2 right-2 z-10 text-white text-[10px] sm:text-[11px] font-bold h-5 px-2 rounded flex items-center justify-center shadow-2xs pointer-events-none"
            style={{ backgroundColor: siteConfig.accentColor || "#CD9D3B" }}
          >
            -{product.discountPercentage}%
          </span>
        )}

        <Link
          href={detailHref}
          className="block relative w-full aspect-[3/4] rounded-lg overflow-hidden bg-[#f5f7f6] cursor-pointer"
        >
          <SafeImage
            src={product.image}
            alt={product.name}
            fill
            priority={priority}
            targetWidth={compact ? 340 : 440}
            imageQuality={76}
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 23vw"
            className={`object-cover ${
              (product.category || "").toLowerCase().includes("bag")
                ? "object-center"
                : "object-top"
            } group-hover:scale-105 transition-transform duration-300 ease-out`}
          />
        </Link>

        {/* Compact Always-Accessible Quick View + Add to Cart Bar (High-Contrast on Hover) */}
        <div className="absolute inset-x-1.5 bottom-1.5 z-10 flex items-center justify-center gap-1 pointer-events-none">
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              className={`pointer-events-auto flex items-center justify-center gap-1 bg-white/90 text-[#023F2F] hover:bg-[#023F2F] hover:text-white font-bold rounded-lg shadow-xs border border-white/80 backdrop-blur-xs transition-all duration-200 cursor-pointer whitespace-nowrap ${
                compact
                  ? "h-6 px-1.5 text-[9.5px]"
                  : "h-6 sm:h-7 px-2 sm:px-2.5 text-[10px] sm:text-[11px]"
              }`}
              title="Quick View"
            >
              <Eye className="w-3 h-3 shrink-0 text-[#CD9D3B]" />
              <span>{compact ? "View" : "Quick View"}</span>
            </button>
          )}

          <button
            type="button"
            disabled={addingCart}
            onClick={handleAddToCartOnly}
            className={`pointer-events-auto flex items-center justify-center gap-1 bg-white/90 text-[#023F2F] group-hover:bg-[#023F2F] group-hover:text-white hover:bg-[#01291e] font-bold rounded-lg shadow-xs border border-white/80 group-hover:border-[#023F2F] backdrop-blur-xs transition-all duration-200 cursor-pointer whitespace-nowrap disabled:opacity-60 ${
              compact
                ? "h-6 px-1.5 text-[9.5px]"
                : "h-6 sm:h-7 px-2 sm:px-2.5 text-[10px] sm:text-[11px]"
            }`}
            title="Add to Cart"
          >
            {addingCart ? (
              <Loader2 className="w-3 h-3 animate-spin shrink-0" />
            ) : (
              <ShoppingCart className="w-3 h-3 shrink-0 text-[#CD9D3B]" />
            )}
            <span>
              {addingCart ? "..." : compact ? "Cart" : "Add Cart"}
            </span>
          </button>
        </div>
      </div>

      <div className="pt-2.5 flex-1 flex flex-col justify-between">
        <div className="text-center space-y-1">
          <Link
            href={detailHref}
            className="min-h-[36px] sm:min-h-[40px] flex items-center justify-center px-1"
          >
            <h3
              className="text-xs sm:text-[13px] font-semibold text-[#141917] hover:text-[#023F2F] transition-colors line-clamp-2 leading-snug text-center"
              title={product.name}
            >
              {product.name}
            </h3>
          </Link>

          <div
            className="h-6 flex items-center justify-center text-xs sm:text-[13px] font-extrabold"
            style={{ color: siteConfig.primaryColor || "#023F2F" }}
          >
            {product.priceMax ? (
              <span>
                Tk {product.price.toLocaleString()} - Tk{" "}
                {product.priceMax.toLocaleString()}
              </span>
            ) : (
              <div className="flex items-center justify-center gap-1.5">
                {product.originalPrice && (
                  <span className="text-[11px] text-gray-400 line-through font-normal">
                    Tk {product.originalPrice.toLocaleString()}
                  </span>
                )}
                <span>Tk {product.price.toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={ordering}
          onClick={handleOrderNow}
          className={`w-full text-white font-semibold rounded-lg transition-all shadow-2xs active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-70 ${
            compact ? "mt-2 h-8 text-[11px]" : "mt-2.5 h-9 sm:h-10 text-xs"
          }`}
          style={{ backgroundColor: siteConfig.primaryColor || "#023F2F" }}
        >
          {ordering ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
          ) : (
            <ShoppingBag
              className="w-3.5 h-3.5"
              style={{ color: siteConfig.accentColor || "#CD9D3B" }}
            />
          )}
          <span>{ordering ? "Adding..." : "Order Now"}</span>
        </button>
      </div>
    </div>
  );
}

export const ProductCard = React.memo(ProductCardBase);
