"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Truck,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { axiosInstance, extractApiErrorMessage } from "@/lib/axios";
import { SafeImage } from "@/components/ui/SafeImage";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    setIsOrderDrawerOpen,
    removeFromCart,
    updateQuantity,
    totalItems,
    totalAmount,
    clearCart,
  } = useCart();
  const { siteConfig } = useStore();

  const [couponCode, setCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  if (!isCartOpen) return null;

  const FREE_SHIPPING_THRESHOLD = siteConfig.freeDeliveryThreshold || 2500;
  const isFreeAll = Boolean(siteConfig.isFreeDeliveryAll);
  const progressPercent = isFreeAll
    ? 100
    : FREE_SHIPPING_THRESHOLD > 0
      ? Math.min(100, Math.round((totalAmount / FREE_SHIPPING_THRESHOLD) * 100))
      : 0;
  const amountNeeded = isFreeAll
    ? 0
    : Math.max(0, FREE_SHIPPING_THRESHOLD - totalAmount);
  const isFreeDelivery =
    isFreeAll ||
    (FREE_SHIPPING_THRESHOLD > 0 && totalAmount >= FREE_SHIPPING_THRESHOLD);
  const deliveryCharge =
    totalAmount === 0
      ? 0
      : isFreeDelivery
        ? 0
        : siteConfig.deliveryFeeInsideDhaka;
  const grandTotal = Math.max(
    0,
    totalAmount + deliveryCharge - discountAmount
  );

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    setIsApplyingCoupon(true);
    try {
      const res = await axiosInstance.post("/store/v1/coupons/validate", {
        code,
        subtotal: totalAmount,
      });
      setDiscountAmount(res.data?.data?.discountAmount || 0);
      setCouponApplied(true);
    } catch (err) {
      setDiscountAmount(0);
      setCouponApplied(false);
      setCouponError(extractApiErrorMessage(err, "সঠিক কুপন কোড দিন"));
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleProceedToFullOrder = () => {
    setIsCartOpen(false);
    setIsOrderDrawerOpen(true);
  };

  return (
    <div className="fixed inset-0 z-[80] overflow-hidden">
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 w-full flex justify-end pl-5 sm:pl-10 pointer-events-none">
        <div className="w-full max-w-[385px] sm:max-w-md h-full bg-white shadow-2xl flex flex-col justify-between pointer-events-auto relative z-10">
          {/* Header */}
          <div className="px-5 py-4 bg-[#023F2F] text-white flex items-center justify-between border-b border-[#01291e]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#CD9D3B] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                  Shopping Bag ({totalItems})
                </h2>
                <p className="text-[10px] text-emerald-100/80">
                  {siteConfig.brandName || "SMRI Atelier"} •{" "}
                  {siteConfig.brandSubtitle || "Modest & Luxury"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          {cart.length > 0 && (
            <div className="px-5 py-2.5 bg-[#f4f7f5] border-b border-gray-200/70 text-xs">
              <div className="flex items-center justify-between font-semibold mb-1.5 text-[11px]">
                <span className="flex items-center gap-1.5 text-gray-800">
                  <Truck className="w-3.5 h-3.5 text-[#CD9D3B]" />
                  {isFreeDelivery ? (
                    <span className="text-[#023F2F] font-bold">
                      🎉 ফ্রি ডেলিভারি আনলক হয়েছে!
                    </span>
                  ) : (
                    <span>
                      ফ্রি ডেলিভারির জন্য আরও{" "}
                      <strong className="text-[#023F2F]">
                        Tk {amountNeeded}
                      </strong>{" "}
                      যোগ করুন
                    </span>
                  )}
                </span>
                <span className="text-[#023F2F] font-bold">
                  {progressPercent}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-gray-200 rounded-md overflow-hidden">
                <div
                  className="h-full bg-[#023F2F] transition-all duration-500 rounded-md"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 divide-y divide-gray-100">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-12">
                <div className="w-16 h-16 rounded-2xl bg-[#eff6f3] flex items-center justify-center mb-3 text-[#023F2F]">
                  <ShoppingBag className="w-8 h-8 opacity-75" />
                </div>
                <h3 className="text-base font-bold text-gray-800">
                  আপনার ব্যাগটি খালি রয়েছে
                </h3>
                <p className="text-xs text-gray-400 max-w-xs mt-1 mb-5">
                  আমাদের এক্সক্লুসিভ সাবিহা গাউন বোরকা, এমব্রয়ডারি বোরকা এবং লেডিস ব্যাগ কালেকশন দেখুন।
                </p>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="h-10 px-6 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-lg transition-all shadow-sm cursor-pointer"
                >
                  শপিং শুরু করুন
                </button>
              </div>
            ) : (
              <div className="space-y-3.5 pt-1">
                {cart.map(
                  ({
                    product,
                    quantity,
                    selectedSize,
                    selectedOption,
                    unitPrice,
                  }) => {
                    const priceEach = unitPrice ?? product.price;
                    return (
                      <div
                        key={`${product.id}-${selectedSize}-${selectedOption}`}
                        className="flex gap-3 py-2.5 first:pt-0"
                      >
                        <Link
                          href={`/product/${product.id}`}
                          onClick={() => setIsCartOpen(false)}
                          className="relative w-16 h-20 rounded-lg overflow-hidden bg-[#f5f7f6] shrink-0 border border-gray-200/80"
                        >
                          <SafeImage
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="64px"
                            className="object-cover object-top"
                          />
                        </Link>

                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-1">
                              <Link
                                href={`/product/${product.id}`}
                                onClick={() => setIsCartOpen(false)}
                                className="text-xs font-bold text-gray-900 line-clamp-1 hover:text-[#023F2F]"
                              >
                                {product.name}
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  removeFromCart(
                                    product.id,
                                    selectedSize,
                                    selectedOption
                                  )
                                }
                                className="text-gray-400 hover:text-red-600 p-0.5 cursor-pointer"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-gray-500 mt-1">
                              {selectedSize && (
                                <span className="bg-gray-100 px-1.5 py-0.5 rounded font-medium">
                                  সাইজ: {selectedSize}
                                </span>
                              )}
                              {selectedOption && (
                                <span className="bg-[#eff6f3] text-[#023F2F] px-1.5 py-0.5 rounded font-semibold">
                                  {selectedOption}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-gray-50">
                            <div className="h-8 flex items-center border border-gray-300 rounded-md overflow-hidden bg-white">
                              <button
                                type="button"
                                onClick={() =>
                                  void updateQuantity(
                                    product.id,
                                    quantity - 1,
                                    selectedSize,
                                    selectedOption,
                                  )
                                }
                                className="w-8 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 active:bg-gray-200 cursor-pointer transition-colors"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-bold px-2.5 min-w-[26px] text-center">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  void updateQuantity(
                                    product.id,
                                    quantity + 1,
                                    selectedSize,
                                    selectedOption,
                                  )
                                }
                                className="w-8 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 active:bg-gray-200 cursor-pointer transition-colors"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="text-xs font-extrabold text-[#023F2F]">
                              Tk {(priceEach * quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </div>

          {/* Footer Summary & Open Full-Screen Order Drawer CTA */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-gray-200 bg-[#f9fbfa] space-y-3">
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon (যেমন: SMRI10)"
                    className="w-full h-9 pl-8 pr-3 text-xs bg-white border border-gray-300 rounded-lg focus:border-[#023F2F] focus:outline-none"
                  />
                  <Tag className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                </div>
                <button
                  type="submit"
                  disabled={isApplyingCoupon}
                  className="h-9 px-4 bg-[#141917] hover:bg-black text-white text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isApplyingCoupon ? "..." : "Apply"}
                </button>
              </form>

              {couponApplied && (
                <p className="text-[11px] font-semibold text-[#023F2F]">
                  কুপন প্রয়োগ হয়েছে! ছাড়: Tk {discountAmount}
                </p>
              )}
              {couponError && (
                <p className="text-[11px] font-semibold text-red-600">
                  {couponError}
                </p>
              )}

              <div className="space-y-1 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    Tk {totalAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charge</span>
                  <span className="font-semibold">
                    {deliveryCharge === 0 ? "FREE" : `Tk ${deliveryCharge}`}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#023F2F] font-semibold">
                    <span>Discount</span>
                    <span>-Tk {discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-gray-900 pt-2 border-t border-gray-200">
                  <span>Grand Total</span>
                  <span className="text-[#023F2F] text-base">
                    Tk {grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void clearCart()}
                  className="h-11 px-4 text-xs font-semibold text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg border border-gray-300 cursor-pointer active:scale-[0.98] transition-all"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleProceedToFullOrder}
                  className="flex-1 h-11 flex items-center justify-center gap-2 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs sm:text-sm font-bold px-4 rounded-lg shadow-sm transition-all cursor-pointer"
                >
                  <span>অর্ডার সম্পন্ন করুন</span>
                  <ArrowRight className="w-4 h-4 text-[#CD9D3B]" />
                </button>
              </div>

              <p className="text-[10px] text-gray-400 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#023F2F]" />
                <span>Cash on Delivery • সারাদেশে দ্রুত ডেলিভারি</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
