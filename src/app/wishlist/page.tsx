"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Trash2, ChevronRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { SafeImage } from "@/components/ui/SafeImage";
import { Product } from "@/types/ecommerce";

export default function WishlistPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { wishlist: wishlistRecords, isSessionLoading } = useStore();
  const { toggleWishlist, addToCart, setIsCartOpen } = useCart();

  const wishlistedProducts = wishlistRecords
    .map((w) => w.product)
    .filter(Boolean);

  const handleMoveToCart = async (product: Product) => {
    await addToCart(product, 1);
    await toggleWishlist(product.id);
  };

  const handleAddAllToCart = async () => {
    for (const p of wishlistedProducts) {
      await addToCart(p, 1);
    }
    setIsCartOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141917] font-sans selection:bg-[#023F2F] selection:text-white w-full max-w-full overflow-x-hidden">
      <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
      <MobileNav
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 py-6 w-full">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-6">
          <Link href="/" className="hover:text-[#023F2F] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-[#023F2F] font-semibold">My Wishlist</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#eff6f3] text-[#023F2F] flex items-center justify-center">
              <Heart className="w-5 h-5 fill-[#023F2F]" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#023F2F] tracking-tight">
                My Saved Wishlist
              </h1>
              <p className="text-xs text-gray-500">
                {wishlistedProducts.length}{" "}
                {wishlistedProducts.length === 1 ? "item" : "items"} saved in database
              </p>
            </div>
          </div>

          {wishlistedProducts.length > 0 && (
            <button
              type="button"
              onClick={() => void handleAddAllToCart()}
              className="h-10 px-5 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-[#CD9D3B]" />
              <span>Add All to Cart</span>
            </button>
          )}
        </div>

        {isSessionLoading && wishlistedProducts.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-gray-200 rounded-xl p-3 animate-pulse space-y-3"
              >
                <div className="aspect-[3/4] bg-gray-200 rounded-lg" />
                <div className="h-4 bg-gray-200 rounded mx-4" />
                <div className="h-9 bg-gray-200 rounded-lg" />
              </div>
            ))}
          </div>
        ) : wishlistedProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200/80 p-8 sm:p-16 text-center max-w-lg mx-auto shadow-xs my-8">
            <div className="w-16 h-16 rounded-2xl bg-[#eff6f3] text-[#023F2F] flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 opacity-75" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">
              Your Wishlist is Empty
            </h2>
            <p className="text-xs text-gray-500 mt-1.5 mb-6 max-w-xs mx-auto leading-relaxed">
              পছন্দের সাবিহা গাউন বোরকা, এমব্রয়ডারি বোরকা ও লেডিস ব্যাগ সেভ করতে হার্ট আইকনে ক্লিক করুন।
            </p>
            <Link
              href="/#new-arrivals"
              className="h-10 px-6 inline-flex items-center bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-lg shadow-sm"
            >
              Browse Collections
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
            {wishlistedProducts.map((product) => (
              <div
                key={product.id}
                className="group h-full bg-white border border-gray-200 rounded-xl p-2.5 flex flex-col justify-between hover:shadow-lg transition-all"
              >
                <div className="relative w-full">
                  <button
                    type="button"
                    onClick={() => void toggleWishlist(product.id)}
                    className="absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center rounded-lg bg-white/90 hover:bg-white text-red-600 shadow-xs cursor-pointer"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <Link
                    href={`/product/${product.slug || product.id}`}
                    className="block relative w-full aspect-[3/4] rounded-lg overflow-hidden bg-[#f5f7f6]"
                  >
                    <SafeImage
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className={`object-cover ${
                        (product.category || "").toLowerCase().includes("bag")
                          ? "object-center"
                          : "object-top"
                      }`}
                    />
                  </Link>
                </div>

                <div className="mt-2.5 flex-1 flex flex-col justify-between text-center">
                  <div>
                    <Link
                      href={`/product/${product.slug || product.id}`}
                      className="min-h-[38px] flex items-center justify-center px-1"
                    >
                      <span className="text-xs sm:text-[13px] font-semibold text-gray-800 hover:text-[#023F2F] line-clamp-2">
                        {product.name}
                      </span>
                    </Link>
                    <p className="h-6 flex items-center justify-center text-xs font-extrabold text-[#023F2F]">
                      Tk {product.price.toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleMoveToCart(product)}
                    className="mt-2 h-9 sm:h-10 w-full bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-[#CD9D3B]" />
                    <span>Move to Cart</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <FloatingContact />
      <Footer />
    </div>
  );
}
