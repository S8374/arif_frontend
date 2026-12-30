"use client";

import React from "react";
import Link from "next/link";
import { X, Heart, Trash2, ShoppingCart, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { SafeImage } from "@/components/ui/SafeImage";
import { Product } from "@/types/ecommerce";

export function WishlistDrawer() {
  const { wishlist: wishlistRecords, siteConfig } = useStore();
  const {
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    setIsCartOpen,
  } = useCart();

  if (!isWishlistOpen) return null;

  const wishlistedProducts = wishlistRecords
    .map((w) => w.product)
    .filter(Boolean);

  const handleMoveToCart = (product: Product) => {
    void addToCart(product, 1);
    void toggleWishlist(product.id);
  };

  const handleAddAllToCart = () => {
    for (const p of wishlistedProducts) {
      void addToCart(p, 1);
    }
    setIsWishlistOpen(false);
    setIsCartOpen(true);
  };

  return (
    <div className="fixed inset-0 z-[80] overflow-hidden">
      <div
        onClick={() => setIsWishlistOpen(false)}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 w-full flex justify-end pl-5 sm:pl-10 pointer-events-none">
        <div className="w-full max-w-[385px] sm:max-w-md h-full bg-white shadow-2xl flex flex-col justify-between pointer-events-auto relative z-10 transition-transform">
          <div
            className="px-5 py-4 text-white flex items-center justify-between border-b border-black/15"
            style={{ backgroundColor: siteConfig.primaryColor || "#023F2F" }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg text-white flex items-center justify-center"
                style={{ backgroundColor: siteConfig.accentColor || "#CD9D3B" }}
              >
                <Heart className="w-4 h-4 fill-white" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                  My Wishlist ({wishlist.length})
                </h2>
                <p className="text-[10px] text-emerald-100/80">
                  Saved borka & modest wear items
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsWishlistOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close wishlist"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 divide-y divide-gray-100">
            {wishlistedProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-12">
                <div className="w-16 h-16 rounded-2xl bg-[#eff6f3] flex items-center justify-center mb-3 text-[#023F2F]">
                  <Heart className="w-8 h-8 opacity-65" />
                </div>
                <h3 className="text-base font-bold text-gray-800">
                  আপনার উইশলিস্ট খালি
                </h3>
                <p className="text-xs text-gray-400 max-w-xs mt-1 mb-5">
                  পছন্দের বোরকা বা ব্যাগগুলোর লাভ আইকনে ক্লিক করে এখানে সেভ করে রাখুন।
                </p>
                <button
                  type="button"
                  onClick={() => setIsWishlistOpen(false)}
                  className="h-10 px-6 text-white text-xs font-bold rounded-lg transition-all shadow-sm cursor-pointer"
                  style={{
                    backgroundColor: siteConfig.primaryColor || "#023F2F",
                  }}
                >
                  কালেকশন দেখুন
                </button>
              </div>
            ) : (
              wishlistedProducts.map((product) => (
                <div
                  key={product.id}
                  className="py-3.5 flex gap-3.5 items-center"
                >
                  <Link
                    href={`/product/${product.slug || product.id}`}
                    onClick={() => setIsWishlistOpen(false)}
                    className="relative w-16 h-20 rounded-lg overflow-hidden bg-gray-100 shrink-0 border border-gray-200"
                  >
                    <SafeImage
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="64px"
                      className={`object-cover ${
                        (product.category || "").toLowerCase().includes("bag")
                          ? "object-center"
                          : "object-top"
                      }`}
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${product.slug || product.id}`}
                      onClick={() => setIsWishlistOpen(false)}
                      className="text-xs sm:text-sm font-bold text-gray-900 hover:text-[#023F2F] line-clamp-1 transition-colors"
                    >
                      {product.name}
                    </Link>

                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-extrabold text-[#023F2F]">
                        Tk {product.price.toLocaleString()}
                      </span>
                      {product.originalPrice && (
                        <span className="text-[11px] text-gray-400 line-through">
                          Tk {product.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => void handleMoveToCart(product)}
                        className="h-8 px-3 bg-[#023F2F] hover:bg-[#01291e] text-white text-[11px] font-bold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ShoppingCart className="w-3 h-3 text-[#CD9D3B]" />
                        <span>Move to Cart</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void toggleWishlist(product.id)}
                        className="h-8 w-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors cursor-pointer"
                        aria-label="Remove from wishlist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {wishlistedProducts.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-gray-200 bg-[#f9fbfa] space-y-2.5">
              <button
                type="button"
                onClick={() => void handleAddAllToCart()}
                className="w-full h-11 text-white text-xs sm:text-sm font-bold rounded-lg shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: siteConfig.primaryColor || "#023F2F",
                }}
              >
                <ShoppingCart className="w-4 h-4 text-[#CD9D3B]" />
                <span>Add All to Cart ({wishlistedProducts.length})</span>
              </button>

              <Link
                href="/wishlist"
                onClick={() => setIsWishlistOpen(false)}
                className="w-full h-10 bg-white border border-gray-300 hover:border-[#023F2F] text-xs font-bold text-gray-700 hover:text-[#023F2F] rounded-lg flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>View Full Wishlist Page</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
