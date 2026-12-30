"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  History,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function LoginClient() {
  const router = useRouter();
  const { user, isAuthenticated, login, register } = useAuth();
  const { activities, cart, wishlist, siteConfig, isSessionLoading } = useStore();

  const [activeTab, setActiveTab] = useState<"signin" | "register">("signin");
  const [showPassword, setShowPassword] = useState(false);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isSessionLoading && isAuthenticated && user) {
      router.replace(user.role === "admin" ? "/admin" : "/account");
    }
  }, [isAuthenticated, user, isSessionLoading, router]);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted && isAuthenticated && user) {
        router.replace(user.role === "admin" ? "/admin" : "/account");
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [isAuthenticated, user, router]);

  if (isSessionLoading || (isAuthenticated && user)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f7faf8] text-[#023F2F] gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-[#023F2F]" />
        <p className="text-xs font-semibold text-gray-600">
          {isAuthenticated
            ? "আপনি ইতোমধ্যেই সাইন ইন করেছেন, ড্যাশবোর্ডে নেওয়া হচ্ছে..."
            : "সেশন যাচাই করা হচ্ছে..."}
        </p>
      </div>
    );
  }

  const guestPendingCount = activities.length + cart.length + wishlist.length;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await login(identifier, password);
      if (res.success) {
        router.replace(res.role === "admin" ? "/admin" : "/account");
      } else {
        setErrorMessage(
          res.message || "ইমেইল/মোবাইল নম্বর অথবা পাসওয়ার্ড সঠিক নয়।",
        );
      }
    } catch {
      setErrorMessage("নেটওয়ার্ক সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await register(fullName, identifier, password);
      if (res.success) {
        router.replace("/account");
      } else {
        setErrorMessage(
          res.message || "অ্যাকাউন্ট তৈরি করা যায়নি। তথ্য যাচাই করুন।",
        );
      }
    } catch {
      setErrorMessage("নেটওয়ার্ক সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7faf8] text-[#141917] font-sans selection:bg-[#023F2F] selection:text-white w-full max-w-full overflow-x-hidden">
      <header className="bg-white border-b border-gray-200 py-3.5 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/">
            <BrandLogo variant="dark" size="sm" />
          </Link>

          <Link
            href="/"
            className="h-9 px-3.5 flex items-center gap-1.5 text-xs font-semibold text-[#023F2F] bg-[#eff6f3] hover:bg-[#e1efe9] rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Store</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-200/80 p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-1.5">
            <h1
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ color: siteConfig.primaryColor || "#023F2F" }}
            >
              {activeTab === "signin"
                ? "Sign In to Your Account"
                : "Create New Account"}
            </h1>
            <p className="text-xs text-gray-500 max-w-xs mx-auto">
              {activeTab === "signin"
                ? "Manage your orders, restored activity, wishlist & delivery address"
                : "অর্ডার ট্র্যাকিং ও পূর্ববর্তী ভিজিট হিস্ট্রি সংরক্ষণ করতে অ্যাকাউন্ট খুলুন"}
            </p>
          </div>

          {guestPendingCount > 0 && (
            <div className="p-3 rounded-xl bg-[#fbf6ea] border border-[#CD9D3B]/35 text-[11px] text-[#023F2F] font-semibold flex items-start gap-2">
              <History className="w-4 h-4 text-[#CD9D3B] shrink-0 mt-0.5" />
              <span>
                এই ডিভাইস থেকে আপনার {activities.length}টি অ্যাক্টিভিটি,{" "}
                {cart.length}টি কার্ট আইটেম এবং {wishlist.length}টি উইশলিস্ট সংরক্ষিত আছে — সাইন ইন করলেই অ্যাকাউন্টে যুক্ত হবে।
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 p-1 bg-[#f4f7f5] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setActiveTab("signin");
                setErrorMessage(null);
              }}
              className={`h-9 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "signin"
                  ? "bg-white text-[#023F2F] shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("register");
                setErrorMessage(null);
              }}
              className={`h-9 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "register"
                  ? "bg-white text-[#023F2F] shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Create Account
            </button>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {errorMessage}
            </div>
          )}

          {activeTab === "signin" ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Mobile Number or Email
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. 01812345678 or sumaiya@smri-atelier.com"
                    className="w-full h-11 pl-10 pr-3 text-xs sm:text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:ring-1 focus:ring-[#023F2F] focus:outline-none transition-all"
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-11 pl-10 pr-10 text-xs sm:text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:ring-1 focus:ring-[#023F2F] focus:outline-none transition-all"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 text-gray-400 hover:text-gray-600 absolute right-3 top-3 cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center">
                <input
                  id="remember-device"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#023F2F] focus:ring-[#023F2F]"
                />
                <label
                  htmlFor="remember-device"
                  className="ml-2 block text-xs text-gray-600"
                >
                  Keep me signed in on this device
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: siteConfig.primaryColor || "#023F2F",
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Account</span>
                    <ArrowRight
                      className="w-4 h-4"
                      style={{ color: siteConfig.accentColor || "#CD9D3B" }}
                    />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Sumaiya Akhter"
                    className="w-full h-11 pl-10 pr-3 text-xs sm:text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:ring-1 focus:ring-[#023F2F] focus:outline-none transition-all"
                  />
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Mobile Number or Email
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. 01800000000 or name@example.com"
                    className="w-full h-11 pl-10 pr-3 text-xs sm:text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:ring-1 focus:ring-[#023F2F] focus:outline-none transition-all"
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Create Password (At least 6 characters)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter secure password"
                    className="w-full h-11 pl-10 pr-10 text-xs sm:text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:ring-1 focus:ring-[#023F2F] focus:outline-none transition-all"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 text-gray-400 hover:text-gray-600 absolute right-3 top-3 cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: siteConfig.primaryColor || "#023F2F",
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create My Account</span>
                    <ArrowRight
                      className="w-4 h-4"
                      style={{ color: siteConfig.accentColor || "#CD9D3B" }}
                    />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-gray-100 text-center text-[11px] text-gray-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#023F2F]" />
            <span>PostgreSQL Persistent Session &amp; Device Sync</span>
          </div>
        </div>
      </main>
    </div>
  );
}
