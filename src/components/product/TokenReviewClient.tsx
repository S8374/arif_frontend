"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Star,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { axiosInstance, extractApiErrorMessage } from "@/lib/axios";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { Footer } from "@/components/layout/Footer";
import { SafeImage } from "@/components/ui/SafeImage";
import { Product } from "@/types/ecommerce";

interface InviteResponseData {
  valid: boolean;
  reason?: string;
  message?: string;
  token?: string;
  customerName?: string | null;
  expiresAt?: string;
  remainingUses?: number;
  product?: Product;
}

export function TokenReviewClient({ token }: { token: string }) {
  const { showToast, refreshBootstrap } = useStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [inviteData, setInviteData] = useState<InviteResponseData | null>(null);

  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    axiosInstance
      .get(`/store/v1/review-invites/${encodeURIComponent(token)}`)
      .then((res) => {
        if (!active) return;
        const data = res.data?.data as InviteResponseData | undefined;
        setInviteData(data || { valid: false, message: "লিংকটি সঠিক নয়" });
        if (data?.customerName) {
          setUserName(data.customerName);
        }
      })
      .catch((err) => {
        if (!active) return;
        setInviteData({
          valid: false,
          message: extractApiErrorMessage(err, "রিভিউ লিংকটি যাচাই করা যায়নি"),
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !comment.trim() || submitting) return;
    setSubmitting(true);
    try {
      await axiosInstance.post(
        `/store/v1/review-invites/${encodeURIComponent(token)}/submit`,
        {
          userName: userName.trim(),
          rating,
          comment: comment.trim(),
        },
      );
      setSubmitted(true);
      await refreshBootstrap();
      showToast("ধন্যবাদ! আপনার ভেরিফায়েড রিভিউ সফলভাবে প্রকাশিত হয়েছে।", "success");
    } catch (err) {
      showToast(
        extractApiErrorMessage(err, "রিভিউ জমা দেওয়া যায়নি"),
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const product = inviteData?.product;
  const expiryLabel = inviteData?.expiresAt
    ? new Date(inviteData.expiresAt).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#f7faf8] text-[#141917] font-sans">
      <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
      {isMobileMenuOpen && (
        <MobileNav
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
      )}

      <main className="flex-1 max-w-2xl mx-auto px-4 py-10 sm:py-14 w-full">
        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center space-y-3 shadow-xs">
            <Loader2 className="w-8 h-8 animate-spin text-[#023F2F] mx-auto" />
            <p className="text-xs font-semibold text-gray-500">
              আপনার রিভিউ লিংক যাচাই করা হচ্ছে...
            </p>
          </div>
        ) : submitted && product ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 sm:p-10 text-center space-y-4 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-[#eff6f3] text-[#023F2F] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#023F2F]">
              ধন্যবাদ! আপনার রিভিউ প্রকাশিত হয়েছে
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
              &ldquo;{product.name}&rdquo; প্রোডাক্টে আপনার মূল্যবান মতামত ভেরিফায়েড কাস্টমার রিভিউ হিসেবে যুক্ত হয়েছে।
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                href={`/product/${product.slug || product.id}`}
                className="h-10 px-6 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-lg inline-flex items-center gap-2 transition-colors"
              >
                <span>প্রোডাক্ট পেজে দেখুন</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#CD9D3B]" />
              </Link>
              <Link
                href="/"
                className="h-10 px-5 border border-gray-300 hover:border-[#023F2F] text-gray-700 text-xs font-bold rounded-lg inline-flex items-center"
              >
                হোমে ফিরে যান
              </Link>
            </div>
          </div>
        ) : !inviteData?.valid || !product ? (
          <div className="bg-white rounded-2xl border border-red-200/80 p-8 sm:p-10 text-center space-y-4 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-gray-900">
              রিভিউ লিংকটি সক্রিয় নয়
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
              {inviteData?.message ||
                "দুঃখিত, এই রিভিউ লিংকটির মেয়াদ শেষ হয়ে গেছে অথবা ইতোমধ্যে ব্যবহৃত হয়েছে।"}
            </p>
            {expiryLabel && (
              <p className="text-[11px] text-gray-400">
                নির্ধারিত মেয়াদ ছিল: {expiryLabel}
              </p>
            )}
            <div className="pt-2">
              <Link
                href="/"
                className="h-10 px-6 bg-[#023F2F] text-white text-xs font-bold rounded-lg inline-flex items-center gap-2"
              >
                <span>স্টোর ভিজিট করুন</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#CD9D3B]" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#CD9D3B]" />
                <span>Verified Customer Review Invitation</span>
              </div>
              {expiryLabel && (
                <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Expires: {expiryLabel}</span>
                </div>
              )}
            </div>

            {/* Product Preview */}
            <div className="flex items-center gap-4 p-3.5 rounded-xl bg-[#f9fbfa] border border-gray-200/80">
              <div className="relative w-16 h-20 rounded-lg overflow-hidden bg-white border border-gray-200 shrink-0">
                <SafeImage
                  src={product.image}
                  alt={product.name}
                  fill
                  targetWidth={160}
                  sizes="64px"
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-[11px] font-semibold text-[#023F2F]">
                  {product.category}
                </p>
                <h1 className="font-display text-lg font-bold text-gray-900 truncate">
                  {product.name}
                </h1>
                <p className="text-xs font-extrabold text-[#023F2F]">
                  Tk {product.price.toLocaleString()}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  আপনার নাম *
                </label>
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="আপনার পূর্ণ নাম লিখুন"
                  className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  রেটিং দিন *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="cursor-pointer p-1 hover:scale-110 transition-transform"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= rating
                            ? "fill-[#CD9D3B] text-[#CD9D3B]"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#023F2F] ml-1">
                    {rating}.0 / 5
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  প্রোডাক্ট সম্পর্কে আপনার মতামত *
                </label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="কাপড়ের মান, সেলাই, ফিনিশিং ও ডেলিভারি অভিজ্ঞতা লিখুন..."
                  className="w-full p-3 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs sm:text-sm font-bold rounded-lg flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Submit Verified Review</span>
              </button>
            </form>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
