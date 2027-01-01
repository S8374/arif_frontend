"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  X,
  ShoppingBag,
  Heart,
  Plus,
  Minus,
  ArrowRight,
  Star,
} from "lucide-react";
import { Product } from "@/types/ecommerce";
import { useCart } from "@/context/CartContext";
import { SafeImage } from "@/components/ui/SafeImage";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addToCart, toggleWishlist, isWishlisted, setIsOrderDrawerOpen } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>("৫২");
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number>(0);

  if (!product) return null;

  const wishlisted = isWishlisted(product.id);
  const isBag = product.category.toLowerCase().includes("bag");
  const sizes =
    product.sizes || (isBag ? ["Medium", "Large"] : ["৫০", "৫২", "৫৪", "৫৬"]);
  const packageOptions =
    product.packageOptions ||
    (isBag
      ? [{ label: "Single Bag", price: product.price }]
      : [
          { label: "শুধু বোরকা", price: product.price },
          { label: "হিজাব সহ", price: product.priceMax || product.price + 200 },
        ]);

  const activeOption = packageOptions[selectedOptionIdx] || packageOptions[0];
  const currentPrice = activeOption?.price || product.price;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-200 z-10 animate-in zoom-in-95 duration-200">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 z-20 w-9 h-9 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
            aria-label="Close quick view"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left Image */}
            <div className="relative aspect-[3/4] md:aspect-auto md:min-h-[420px] bg-[#f5f7f6]">
              {product.discountPercentage && (
                <span className="absolute top-3 right-3 z-10 bg-[#CD9D3B] text-white text-xs font-bold h-6 px-2.5 rounded flex items-center justify-center">
                  -{product.discountPercentage}%
                </span>
              )}
              <SafeImage
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 350px"
                className={`object-cover ${
                  isBag ? "object-center" : "object-top"
                }`}
              />
            </div>

            {/* Right Info */}
            <div className="p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <h2 className="text-lg sm:text-xl font-bold text-[#141917] pr-8">
                  {product.name}
                </h2>

                {(product.reviewsCount ?? product.reviews?.length ?? 0) > 0 &&
                  (product.rating ?? 0) > 0 && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-3.5 h-3.5 ${
                              starIdx <= Math.round(product.rating || 0)
                                ? "fill-[#CD9D3B] text-[#CD9D3B]"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-bold text-[#141917]">
                        {(product.rating || 0).toFixed(1)}
                      </span>
                      <span className="text-gray-500">
                        ({product.reviewsCount ?? product.reviews?.length ?? 0}{" "}
                        reviews)
                      </span>
                    </div>
                  )}

                <div className="flex items-baseline gap-2.5">
                  {product.originalPrice && (
                    <span className="text-sm text-gray-400 line-through">
                      Tk {product.originalPrice.toLocaleString()}
                    </span>
                  )}
                  <span className="text-xl font-extrabold text-[#023F2F]">
                    Tk {currentPrice.toLocaleString()}
                  </span>
                </div>

                {/* Sizes */}
                <div className="pt-1">
                  <span className="text-xs font-semibold text-gray-700 block mb-1.5">
                    {isBag ? "সাইজ" : "লং সাইজ"}: {selectedSize}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((size) => (
                      <button
                        type="button"
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`h-8 min-w-[42px] px-3 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                          selectedSize === size
                            ? "bg-[#023F2F] text-white border-[#023F2F]"
                            : "bg-white text-gray-700 border-gray-300 hover:border-[#023F2F]"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Package Option */}
                <div className="pt-1">
                  <span className="text-xs font-semibold text-gray-700 block mb-1.5">
                    সেট অপশন: {activeOption?.label}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {packageOptions.map((opt, idx) => (
                      <button
                        type="button"
                        key={opt.label}
                        onClick={() => setSelectedOptionIdx(idx)}
                        className={`h-8 px-3 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                          selectedOptionIdx === idx
                            ? "bg-[#023F2F] text-white border-[#023F2F]"
                            : "bg-white text-gray-700 border-gray-300 hover:border-[#023F2F]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity & Wishlist */}
                <div className="flex items-center gap-3 pt-1">
                  <div className="h-9 flex items-center border border-gray-300 rounded-lg px-1">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-[#023F2F] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-xs font-bold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-[#023F2F] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                      wishlisted
                        ? "border-[#023F2F] bg-[#eff6f3] text-[#023F2F]"
                        : "border-gray-300 text-gray-600 hover:text-[#023F2F]"
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${wishlisted ? "fill-[#023F2F]" : ""}`}
                    />
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    void addToCart(product, quantity, {
                      selectedSize,
                      selectedOption: activeOption?.label,
                      unitPrice: currentPrice,
                    });
                    onClose();
                    setIsOrderDrawerOpen(true);
                  }}
                  className="w-full h-10 bg-[#023F2F] hover:bg-[#01291e] active:scale-[0.98] transition-all text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-[#CD9D3B]" />
                  <span>অর্ডার করুন</span>
                </button>

                <Link
                  href={`/product/${product.slug || product.id}`}
                  onClick={onClose}
                  className="w-full h-9 border border-gray-300 hover:border-[#023F2F] text-gray-800 hover:text-[#023F2F] text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
                >
                  <span>বিস্তারিত দেখুন</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
