"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Tag,
  CheckCircle2,
  ArrowLeft,
  Phone,
  MapPin,
  User,
  CreditCard,
  Banknote,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { axiosInstance, extractApiErrorMessage } from "@/lib/axios";
import { SafeImage } from "@/components/ui/SafeImage";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface ConfirmedOrderSummary {
  orderId: string;
  name: string;
  phone: string;
  address: string;
  deliveryZoneLabel: string;
  paymentMethodLabel: string;
  itemsCount: number;
  grandTotal: number;
}

export function OrderDrawer() {
  const {
    cart,
    isOrderDrawerOpen,
    setIsOrderDrawerOpen,
    removeFromCart,
    updateQuantity,
    updateCartItemVariant,
    waitForCartSync,
    totalItems,
    totalAmount,
  } = useCart();
  const {
    siteConfig,
    products,
    user,
    setCartState,
    addOrderToState,
    refreshBootstrap,
  } = useStore();

  // Checkout state (null means fall back cleanly to authenticated profile defaults)
  const [customerNameDraft, setCustomerName] = useState<string | null>(null);
  const [customerPhoneDraft, setCustomerPhone] = useState<string | null>(null);
  const [deliveryZone, setDeliveryZone] = useState<"dhaka" | "outside">(
    "dhaka"
  );
  const [customerAddressDraft, setCustomerAddress] = useState<string | null>(
    null,
  );
  const customerName = customerNameDraft ?? user?.name ?? "";
  const customerPhone = customerPhoneDraft ?? user?.phone ?? "";
  const customerAddress = customerAddressDraft ?? user?.address ?? "";
  const [orderNote, setOrderNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "cod" | "bkash" | "nagad"
  >("cod");
  const [transactionId, setTransactionId] = useState("");

  // Coupon & submission state
  const [couponCode, setCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Order confirmation receipt state
  const [confirmedOrder, setConfirmedOrder] =
    useState<ConfirmedOrderSummary | null>(null);

  // Prevent background scrolling when full-screen drawer is open
  useEffect(() => {
    if (isOrderDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOrderDrawerOpen]);

  if (!isOrderDrawerOpen) return null;

  const FREE_SHIPPING_THRESHOLD = siteConfig.freeDeliveryThreshold || 2500;
  const isFreeAll = Boolean(siteConfig.isFreeDeliveryAll);
  const isFreeDelivery =
    isFreeAll ||
    (FREE_SHIPPING_THRESHOLD > 0 && totalAmount >= FREE_SHIPPING_THRESHOLD);
  const baseDelivery =
    deliveryZone === "dhaka"
      ? siteConfig.deliveryFeeInsideDhaka
      : siteConfig.deliveryFeeOutsideDhaka;
  const deliveryCharge =
    totalAmount === 0 ? 0 : isFreeDelivery ? 0 : baseDelivery;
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

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || isSubmittingOrder) return;
    setSubmitError(null);
    setIsSubmittingOrder(true);

    try {
      await waitForCartSync();
      const res = await axiosInstance.post("/store/v1/orders", {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        deliveryZone,
        orderNote: orderNote.trim() || undefined,
        couponCode: couponApplied ? couponCode.trim().toUpperCase() : undefined,
        paymentMethod,
        transactionId: transactionId.trim() || undefined,
      });

      const createdOrder = res.data?.data?.order;
      const nextCart = res.data?.data?.cart;
      if (Array.isArray(nextCart)) {
        setCartState(nextCart);
      } else {
        setCartState([]);
      }
      if (createdOrder) {
        addOrderToState(createdOrder);
      }

      const zoneText =
        deliveryZone === "dhaka"
          ? "ঢাকার ভিতরে (২৪-৪৮ ঘণ্টা)"
          : "ঢাকার বাইরে (৪৮-৭২ ঘণ্টা)";
      const payText =
        paymentMethod === "cod"
          ? "Cash on Delivery (পণ্য হাতে পেয়ে টাকা)"
          : paymentMethod === "bkash"
            ? `bKash Payment${transactionId ? ` (TrxID: ${transactionId})` : ""}`
            : `Nagad Payment${transactionId ? ` (TrxID: ${transactionId})` : ""}`;

      setConfirmedOrder({
        orderId: createdOrder?.orderNumber || `SM-${Date.now().toString().slice(-6)}`,
        name: customerName,
        phone: customerPhone,
        address: customerAddress,
        deliveryZoneLabel: zoneText,
        paymentMethodLabel: payText,
        itemsCount: totalItems,
        grandTotal: createdOrder?.grandTotal ?? grandTotal,
      });

      setDiscountAmount(0);
      setCouponApplied(false);
      setCouponCode("");
      void refreshBootstrap();
    } catch (err) {
      setSubmitError(
        extractApiErrorMessage(err, "অর্ডার সাবমিট করা যায়নি, আবার চেষ্টা করুন"),
      );
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleClose = () => {
    setIsOrderDrawerOpen(false);
    setConfirmedOrder(null);
  };

  return (
    <div className="fixed inset-0 z-[95] bg-white flex flex-col w-screen h-screen overflow-hidden animate-in slide-in-from-bottom-4 fade-in duration-200">
      {/* Top Full-Screen Header Bar */}
      <header className="bg-[#023F2F] text-white px-4 sm:px-8 h-16 flex items-center justify-between border-b border-[#01291e] shrink-0 shadow-sm">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={handleClose}
            className="h-9 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#CD9D3B]" />
            <span className="hidden sm:inline">দোকানে ফিরে যান</span>
          </button>

          <BrandLogo variant="light" size="sm" compact />

          <div>
            <h2 className="text-sm sm:text-base font-extrabold leading-tight">
              {confirmedOrder
                ? "অর্ডার কনফার্মেশন রিসিট"
                : "সহজ অর্ডার ও চেকআউট"}
            </h2>
            <p className="text-[10px] sm:text-[11px] text-emerald-100/80">
              {siteConfig.brandName || "SMRI Atelier"} • সারাদেশে দ্রুত হোম ডেলিভারি
            </p>
          </div>
        </div>

        {/* Step Indicator on Desktop */}
        <div className="hidden md:flex items-center gap-3 text-xs">
          <span
            className={`px-3 py-1 rounded-lg font-semibold ${
              !confirmedOrder
                ? "bg-[#CD9D3B] text-white"
                : "bg-white/15 text-emerald-100"
            }`}
          >
            ১. প্রোডাক্ট ও ঠিকানা
          </span>
          <span className="text-emerald-300/60">→</span>
          <span
            className={`px-3 py-1 rounded-lg font-semibold ${
              confirmedOrder
                ? "bg-[#CD9D3B] text-white"
                : "bg-white/15 text-emerald-100"
            }`}
          >
            ২. অর্ডার সম্পন্ন
          </span>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close order drawer"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      {/* Main Scrollable Full-Screen Workspace */}
      <div className="flex-1 overflow-y-auto bg-[#f7faf8]">
        {confirmedOrder ? (
          /* FULL-SCREEN ORDER CONFIRMATION RECEIPT */
          <div className="max-w-xl mx-auto my-8 sm:my-14 px-4">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6 sm:p-10 text-center space-y-6">
              <div className="w-20 h-20 rounded-2xl bg-[#eff6f3] text-[#023F2F] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-11 h-11 text-[#023F2F]" />
              </div>

              <div className="space-y-1.5">
                <span className="inline-block px-3 py-1 rounded-lg bg-[#fbf6ea] text-[#CD9D3B] font-bold text-xs uppercase tracking-wider">
                  Order Confirmed
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#023F2F]">
                  আলহামদুলিল্লাহ! আপনার অর্ডার সম্পন্ন হয়েছে
                </h1>
                <p className="text-xs sm:text-sm text-gray-600">
                  অর্ডার নম্বর:{" "}
                  <strong className="text-[#023F2F] font-mono text-sm">
                    #{confirmedOrder.orderId}
                  </strong>
                </p>
              </div>

              <div className="bg-[#f9fbfa] rounded-xl border border-gray-200/80 p-4 sm:p-5 text-left text-xs space-y-2.5">
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">ক্রেতার নাম:</span>
                  <span className="font-bold text-gray-900">
                    {confirmedOrder.name}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">মোবাইল নম্বর:</span>
                  <span className="font-bold text-gray-900">
                    {confirmedOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">ডেলিভারি এরিয়া:</span>
                  <span className="font-semibold text-gray-800">
                    {confirmedOrder.deliveryZoneLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">ঠিকানা:</span>
                  <span className="font-medium text-gray-800 text-right max-w-[60%]">
                    {confirmedOrder.address}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">পেমেন্ট পদ্ধতি:</span>
                  <span className="font-semibold text-[#023F2F]">
                    {confirmedOrder.paymentMethodLabel}
                  </span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex justify-between text-sm font-black">
                  <span className="text-gray-900">মোট বিল:</span>
                  <span className="text-[#023F2F]">
                    Tk {confirmedOrder.grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              <p className="text-xs text-gray-500">
                শীঘ্রই আমাদের কাস্টমার কেয়ার প্রতিনিধি আপনার{" "}
                <strong>{confirmedOrder.phone}</strong> নম্বরে কল করে ডেলিভারি কনফার্ম করবেন।
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 h-11 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs sm:text-sm font-bold rounded-xl cursor-pointer transition-colors"
                >
                  আরও শপিং করুন
                </button>
                <Link
                  href="/account"
                  onClick={handleClose}
                  className="flex-1 h-11 border border-[#023F2F] text-[#023F2F] hover:bg-[#eff6f3] text-xs sm:text-sm font-bold rounded-xl flex items-center justify-center transition-colors"
                >
                  অর্ডার স্ট্যাটাস দেখুন
                </Link>
              </div>
            </div>
          </div>
        ) : cart.length === 0 ? (
          /* EMPTY ORDER DRAWER STATE */
          <div className="max-w-md mx-auto my-20 px-4 text-center space-y-4">
            <div className="w-20 h-20 rounded-2xl bg-[#eff6f3] text-[#023F2F] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-10 h-10 opacity-75" />
            </div>
            <h2 className="font-display text-2xl font-bold text-gray-900">
              অর্ডার করার জন্য কোনো প্রোডাক্ট নেই
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              অনুগ্রহ করে আমাদের কালেকশন থেকে আপনার পছন্দের বোরকা বা ব্যাগ সিলেক্ট করুন।
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="h-11 px-8 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs sm:text-sm font-bold rounded-xl cursor-pointer"
            >
              কালেকশন দেখুন
            </button>
          </div>
        ) : (
          /* TWO-COLUMN FULL-SCREEN CHECKOUT EXPERIENCE */
          <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
            <form
              id="full-order-form"
              onSubmit={handleConfirmOrder}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
            >
              {/* LEFT COLUMN (7 cols): Delivery Address, Shipping Zone & Payment Method */}
              <div className="lg:col-span-7 space-y-5">
                {/* 1. Shipping Details */}
                <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                    <span className="w-7 h-7 rounded-lg bg-[#023F2F] text-white text-xs font-extrabold flex items-center justify-center">
                      ১
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[#141917]">
                      ডেলিভারি তথ্য দিন
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1.5">
                        আপনার সম্পূর্ণ নাম *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="যেমন: সুমাইয়া আক্তার"
                          className="w-full h-11 pl-10 pr-3 bg-gray-50/70 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:ring-1 focus:ring-[#023F2F] focus:outline-none"
                        />
                        <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1.5">
                        মোবাইল নম্বর *
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className="w-full h-11 pl-10 pr-3 bg-gray-50/70 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:ring-1 focus:ring-[#023F2F] focus:outline-none"
                        />
                        <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      </div>
                    </div>
                  </div>

                  <div className="text-xs">
                    <label className="block font-bold text-gray-700 mb-1.5">
                      সম্পূর্ণ ডেলিভারি ঠিকানা *
                    </label>
                    <div className="relative">
                      <textarea
                        rows={2}
                        required
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        placeholder="বাসা/হোল্ডিং নং, রোড নং, এলাকা, থানা ও জেলার নাম..."
                        className="w-full pl-10 pr-3 py-3 bg-gray-50/70 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:ring-1 focus:ring-[#023F2F] focus:outline-none"
                      />
                      <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    </div>
                  </div>

                  <div className="text-xs">
                    <label className="block font-semibold text-gray-600 mb-1.5">
                      বিশেষ নির্দেশনা (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      placeholder="যেমন: বিকাল ৪টার পর ডেলিভারি করলে ভালো হয়..."
                      className="w-full h-10 px-3 bg-gray-50/70 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:outline-none"
                    />
                  </div>
                </div>

                {/* 2. Delivery Area */}
                <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                    <span className="w-7 h-7 rounded-lg bg-[#023F2F] text-white text-xs font-extrabold flex items-center justify-center">
                      ২
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[#141917]">
                      ডেলিভারি এরিয়া সিলেক্ট করুন
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setDeliveryZone("dhaka")}
                      className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between ${
                        deliveryZone === "dhaka"
                          ? "border-[#023F2F] bg-[#eff6f3]"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div>
                        <p className="font-bold text-gray-900">
                          ঢাকা সিটির ভিতরে
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          ২৪ - ৪৮ ঘণ্টায় হোম ডেলিভারি
                        </p>
                      </div>
                      <span className="font-extrabold text-[#023F2F]">
                        {isFreeDelivery
                          ? "FREE"
                          : `Tk ${siteConfig.deliveryFeeInsideDhaka}`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryZone("outside")}
                      className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between ${
                        deliveryZone === "outside"
                          ? "border-[#023F2F] bg-[#eff6f3]"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div>
                        <p className="font-bold text-gray-900">
                          ঢাকার বাইরে (সারাদেশ)
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          ৪৮ - ৭২ ঘণ্টায় কুরিয়ার ডেলিভারি
                        </p>
                      </div>
                      <span className="font-extrabold text-[#023F2F]">
                        {isFreeDelivery
                          ? "FREE"
                          : `Tk ${siteConfig.deliveryFeeOutsideDhaka}`}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 3. Payment Method */}
                <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                    <span className="w-7 h-7 rounded-lg bg-[#023F2F] text-white text-xs font-extrabold flex items-center justify-center">
                      ৩
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[#141917]">
                      পেমেন্ট পদ্ধতি নির্বাচন করুন
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`h-14 px-3 rounded-xl border-2 flex items-center gap-2.5 transition-all cursor-pointer ${
                        paymentMethod === "cod"
                          ? "border-[#023F2F] bg-[#eff6f3]"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <Banknote className="w-5 h-5 text-[#023F2F] shrink-0" />
                      <div className="text-left">
                        <p className="font-bold text-gray-900 leading-tight">
                          Cash on Delivery
                        </p>
                        <p className="text-[10px] text-gray-500">হাতে পেয়ে টাকা</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("bkash")}
                      className={`h-14 px-3 rounded-xl border-2 flex items-center gap-2.5 transition-all cursor-pointer ${
                        paymentMethod === "bkash"
                          ? "border-[#023F2F] bg-[#eff6f3]"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <CreditCard className="w-5 h-5 text-[#e2136e] shrink-0" />
                      <div className="text-left">
                        <p className="font-bold text-[#e2136e] leading-tight">
                          bKash
                        </p>
                        <p className="text-[10px] text-gray-500">সেন্ড মানি</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("nagad")}
                      className={`h-14 px-3 rounded-xl border-2 flex items-center gap-2.5 transition-all cursor-pointer ${
                        paymentMethod === "nagad"
                          ? "border-[#023F2F] bg-[#eff6f3]"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <CreditCard className="w-5 h-5 text-[#f6921e] shrink-0" />
                      <div className="text-left">
                        <p className="font-bold text-[#f6921e] leading-tight">
                          Nagad
                        </p>
                        <p className="text-[10px] text-gray-500">সেন্ড মানি</p>
                      </div>
                    </button>
                  </div>

                  {paymentMethod !== "cod" && (
                    <div className="p-3.5 rounded-xl bg-[#fbf6ea] border border-[#CD9D3B]/30 text-xs space-y-2 animate-in fade-in">
                      <p className="text-gray-800 font-semibold">
                        অনুগ্রহ করে{" "}
                        <strong className="text-[#023F2F]">
                          {siteConfig.hotline}
                        </strong>{" "}
                        ({paymentMethod === "bkash" ? "বিকাশ" : "নগদ"} পার্সোনাল) নম্বরে{" "}
                        <strong>Tk {grandTotal.toLocaleString()}</strong> Send Money করে নিচে Transaction ID লিখুন (অথবা কনফার্ম কলে শেয়ার করুন):
                      </p>
                      <input
                        type="text"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="Transaction ID (e.g. 9K28LA77...)"
                        className="w-full h-10 px-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN (5 cols): Order Items Review, Variant Tweaks, Summary & Confirm */}
              <div className="lg:col-span-5 lg:sticky lg:top-6 bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <h3 className="text-sm sm:text-base font-bold text-[#141917] flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#CD9D3B]" />
                    <span>আপনার অর্ডার সামারি ({totalItems})</span>
                  </h3>
                  <span className="text-[11px] font-semibold text-[#023F2F] bg-[#eff6f3] px-2.5 py-0.5 rounded-lg">
                    {isFreeAll
                      ? "সারাদেশে ফ্রি ডেলিভারি চলছে!"
                      : isFreeDelivery
                        ? "ফ্রি ডেলিভারি আনলক!"
                        : `${FREE_SHIPPING_THRESHOLD}+ টাকায় ফ্রি ডেলিভারি`}
                  </span>
                </div>

                {/* Ordered Items List with Inline Size / Option / Quantity Editor */}
                <div className="divide-y divide-gray-100 max-h-[340px] overflow-y-auto pr-1 space-y-3">
                  {cart.map((item, idx) => {
                    const detail =
                      products.find((p) => p.id === item.product.id) ||
                      item.product;
                    const availableSizes = detail?.sizes || [
                      "৫০",
                      "৫২",
                      "৫৪",
                      "৫৬",
                    ];
                    const availableOptions = detail?.packageOptions || [];
                    const priceEach = item.unitPrice ?? item.product.price;

                    return (
                      <div
                        key={`${item.product.id}-${idx}`}
                        className="pt-3 first:pt-0 flex gap-3"
                      >
                        <Link
                          href={`/product/${item.product.slug || item.product.id}`}
                          onClick={handleClose}
                          className="relative w-16 h-20 rounded-lg overflow-hidden bg-[#f5f7f6] shrink-0 border border-gray-200/70"
                        >
                          <SafeImage
                            src={item.product.image}
                            alt={item.product.name}
                            fill
                            sizes="64px"
                            className="object-cover object-top"
                          />
                        </Link>

                        <div className="flex-1 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-gray-900 line-clamp-1">
                              {item.product.name}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                removeFromCart(
                                  item.product.id,
                                  item.selectedSize,
                                  item.selectedOption
                                )
                              }
                              className="text-gray-400 hover:text-red-600 cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Inline Size & Set Selector inside Full-Screen Drawer */}
                          <div className="flex flex-wrap gap-1.5 text-[11px]">
                            <select
                              value={item.selectedSize || availableSizes[0]}
                              onChange={(e) =>
                                updateCartItemVariant(idx, {
                                  selectedSize: e.target.value,
                                })
                              }
                              aria-label="Select size"
                              className="h-7 px-2 rounded bg-gray-50 border border-gray-300 font-semibold text-gray-800 focus:outline-none focus:border-[#023F2F]"
                            >
                              {availableSizes.map((s) => (
                                <option key={s} value={s}>
                                  সাইজ: {s}
                                </option>
                              ))}
                            </select>

                            {availableOptions.length > 0 && (
                              <select
                                value={
                                  item.selectedOption ||
                                  availableOptions[0].label
                                }
                                onChange={(e) => {
                                  const found = availableOptions.find(
                                    (o) => o.label === e.target.value
                                  );
                                  updateCartItemVariant(idx, {
                                    selectedOption: e.target.value,
                                    unitPrice: found?.price ?? priceEach,
                                  });
                                }}
                                aria-label="Select option"
                                className="h-7 px-2 rounded bg-[#eff6f3] border border-[#023F2F]/25 font-semibold text-[#023F2F] focus:outline-none"
                              >
                                {availableOptions.map((o) => (
                                  <option key={o.label} value={o.label}>
                                    {o.label} (Tk {o.price})
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <div className="h-8 inline-flex items-center border border-gray-300 rounded-md overflow-hidden bg-white">
                              <button
                                type="button"
                                onClick={() =>
                                  void updateQuantity(
                                    item.product.id,
                                    item.quantity - 1,
                                    item.selectedSize,
                                    item.selectedOption,
                                  )
                                }
                                className="w-8 h-full flex items-center justify-center hover:bg-gray-100 active:bg-gray-200 transition-colors cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 min-w-[26px] text-center text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  void updateQuantity(
                                    item.product.id,
                                    item.quantity + 1,
                                    item.selectedSize,
                                    item.selectedOption,
                                  )
                                }
                                className="w-8 h-full flex items-center justify-center hover:bg-gray-100 active:bg-gray-200 transition-colors cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="text-xs font-extrabold text-[#023F2F]">
                              Tk {(priceEach * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Coupon Section */}
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="কুপন কোড (যেমন: SMRI10)"
                        className="w-full h-9 pl-8 pr-3 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
                      />
                      <Tag className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                    </div>
                    <button
                      type="button"
                      disabled={isApplyingCoupon}
                      onClick={(e) => void handleApplyCoupon(e)}
                      className="h-9 px-4 bg-[#141917] hover:bg-black text-white text-xs font-bold rounded-lg cursor-pointer disabled:opacity-60"
                    >
                      {isApplyingCoupon ? "..." : "Apply"}
                    </button>
                  </div>
                  {couponApplied && (
                    <p className="text-[11px] font-semibold text-[#023F2F] mt-1.5">
                      কুপন প্রয়োগ হয়েছে! ছাড়: Tk {discountAmount}
                    </p>
                  )}
                  {couponError && (
                    <p className="text-[11px] font-semibold text-red-600 mt-1.5">
                      {couponError}
                    </p>
                  )}
                </div>

                {/* Price Totals */}
                <div className="space-y-1.5 text-xs text-gray-600 pt-2 border-t border-gray-100">
                  <div className="flex justify-between">
                    <span>প্রোডাক্ট মূল্য</span>
                    <span className="font-semibold text-gray-900">
                      Tk {totalAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>ডেলিভারি চার্জ</span>
                    <span className="font-semibold text-gray-900">
                      {deliveryCharge === 0 ? (
                        <span className="text-[#023F2F] font-bold">FREE</span>
                      ) : (
                        `Tk ${deliveryCharge}`
                      )}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#023F2F] font-semibold">
                      <span>কুপন ছাড়</span>
                      <span>-Tk {discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-base font-black text-gray-900 pt-2.5 border-t border-gray-200">
                    <span>সর্বমোট বিল</span>
                    <span className="text-xl text-[#023F2F]">
                      Tk {grandTotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                {submitError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Submit Final Order Button */}
                <button
                  type="submit"
                  form="full-order-form"
                  disabled={isSubmittingOrder}
                  className="w-full h-12 bg-[#023F2F] hover:bg-[#01291e] text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-70"
                >
                  {isSubmittingOrder ? (
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#CD9D3B]" />
                  )}
                  <span>
                    {isSubmittingOrder
                      ? "অর্ডার প্রক্রিয়াকরণ হচ্ছে..."
                      : "অর্ডার কনফার্ম করুন"}
                  </span>
                </button>

                <div className="flex items-center justify-center gap-4 text-[11px] text-gray-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#023F2F]" />
                    হোম ডেলিভারি
                  </span>
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#CD9D3B]" />
                    ৭ দিন এক্সচেঞ্জ
                  </span>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
