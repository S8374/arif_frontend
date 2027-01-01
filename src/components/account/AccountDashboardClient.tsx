"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Package,
  Settings,
  LogOut,
  MapPin,
  Truck,
  ChevronRight,
  Heart,
  History,
  Eye,
  ShoppingCart,
  Search,
  Sparkles,
  LayoutDashboard,
  Loader2,
  RefreshCw,
  KeyRound,
  Eye as EyeOpen,
  EyeOff,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { SafeImage } from "@/components/ui/SafeImage";
import { OrderRecord, UserActivityItem } from "@/types/ecommerce";
import type { ServerSessionUser } from "@/lib/server-auth";

type DashboardTab = "overview" | "activity" | "orders" | "settings";

const STATUS_STYLE: Record<OrderRecord["status"], { label: string; cls: string }> = {
  pending: { label: "Pending Confirmation", cls: "bg-amber-100 text-amber-800" },
  confirmed: { label: "Confirmed", cls: "bg-emerald-100 text-emerald-800" },
  processing: { label: "Processing", cls: "bg-indigo-100 text-indigo-800" },
  shipped: { label: "In Transit / Shipped", cls: "bg-blue-100 text-blue-800" },
  delivered: { label: "Delivered", cls: "bg-[#eff6f3] text-[#023F2F]" },
  cancelled: { label: "Cancelled", cls: "bg-red-100 text-red-700" },
};

export function AccountDashboardClient({
  initialVerifiedUser = null,
}: {
  initialVerifiedUser?: ServerSessionUser | null;
}) {
  const router = useRouter();
  const { user, isAuthenticated, updateAccountSecurity, logout } = useAuth();
  const { wishlist, setIsWishlistOpen } = useCart();
  const {
    orders,
    activities,
    isSessionLoading,
    sessionNetworkError,
    retrySession,
    refreshBootstrap,
    showToast,
  } = useStore();
  const effectiveRole = user?.role || initialVerifiedUser?.role;
  const displayUser =
    user ||
    (initialVerifiedUser
      ? {
          id: initialVerifiedUser.id,
          email: initialVerifiedUser.email,
          name: initialVerifiedUser.name,
          role: initialVerifiedUser.role,
          phone: initialVerifiedUser.phone || undefined,
          address: undefined as string | undefined,
          bio: undefined as string | undefined,
        }
      : null);
  const hasVerifiedIdentity = Boolean((isAuthenticated && user) || displayUser);

  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [orderFilter, setOrderFilter] = useState<
    "all" | "active" | "delivered"
  >("all");

  const [savedNameDraft, setSavedName] = useState<string | null>(null);
  const [savedEmailDraft, setSavedEmail] = useState<string | null>(null);
  const [savedPhoneDraft, setSavedPhone] = useState<string | null>(null);
  const [savedAddressDraft, setSavedAddress] = useState<string | null>(null);
  const [savedBioDraft, setSavedBio] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showPwdFields, setShowPwdFields] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const savedName = savedNameDraft ?? user?.name ?? "";
  const savedEmail = savedEmailDraft ?? user?.email ?? "";
  const savedPhone = savedPhoneDraft ?? user?.phone ?? "";
  const savedAddress = savedAddressDraft ?? user?.address ?? "";
  const savedBio = savedBioDraft ?? user?.bio ?? "";

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === "active") {
      return ["pending", "confirmed", "processing", "shipped"].includes(
        o.status,
      );
    }
    if (orderFilter === "delivered") return o.status === "delivered";
    return true;
  });

  const activeOrdersCount = orders.filter((o) =>
    ["pending", "confirmed", "processing", "shipped"].includes(o.status),
  ).length;

  const formatDate = (iso?: string | null) => {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  const renderActivityIcon = (actionType: UserActivityItem["actionType"]) => {
    switch (actionType) {
      case "VIEW_PRODUCT":
        return <Eye className="w-4 h-4 text-[#023F2F]" />;
      case "ADD_TO_CART":
      case "REMOVE_FROM_CART":
        return <ShoppingCart className="w-4 h-4 text-[#CD9D3B]" />;
      case "WISHLIST_ADD":
      case "WISHLIST_REMOVE":
        return <Heart className="w-4 h-4 text-rose-500" />;
      case "SEARCH":
        return <Search className="w-4 h-4 text-blue-600" />;
      case "ORDER_PLACED":
        return <Package className="w-4 h-4 text-emerald-700" />;
      default:
        return <Sparkles className="w-4 h-4 text-[#CD9D3B]" />;
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const res = await updateAccountSecurity({
        displayName: savedName.trim(),
        email: savedEmail.trim() || undefined,
        phone: savedPhone.trim() || undefined,
        address: savedAddress.trim(),
        bio: savedBio.trim(),
      });
      if (!res.success) {
        showToast(res.message || "আপডেট করা যায়নি", "error");
      }
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangeCustomerPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast("নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে", "error");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast("নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মেলেনি", "error");
      return;
    }
    setIsSavingPassword(true);
    try {
      const res = await updateAccountSecurity({
        currentPassword,
        newPassword,
      });
      if (res.success) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        showToast(res.message || "পাসওয়ার্ড পরিবর্তন করা যায়নি", "error");
      }
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  useEffect(() => {
    if (isSessionLoading || sessionNetworkError) return;
    if (!hasVerifiedIdentity) {
      router.replace("/login");
    } else if (effectiveRole === "admin") {
      router.replace("/admin");
    }
  }, [
    isSessionLoading,
    sessionNetworkError,
    hasVerifiedIdentity,
    effectiveRole,
    router,
  ]);

  if (!displayUser && isSessionLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#f7faf8]">
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
        <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full animate-pulse space-y-6">
          <div className="h-36 rounded-2xl bg-gray-200" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-3 h-64 rounded-2xl bg-gray-200" />
            <div className="lg:col-span-9 h-80 rounded-2xl bg-gray-200" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (sessionNetworkError && !displayUser) {
    return (
      <div className="min-h-screen flex flex-col bg-[#f7faf8] text-[#141917]">
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 p-8 shadow-sm text-center space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#023F2F]">
              অ্যাকাউন্ট সেশন লোড হচ্ছে
            </h2>
            <p className="text-xs text-gray-500">
              আপনার সেশন সংরক্ষিত রয়েছে। পুনরায় সংযোগ করতে নিচের বাটনে ক্লিক করুন।
            </p>
            <button
              type="button"
              onClick={() => void retrySession()}
              className="h-10 px-6 bg-[#023F2F] text-white text-xs font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Session</span>
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!displayUser) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-[#141917] w-full max-w-full overflow-x-hidden">
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
        <MobileNav
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-[#eff6f3] flex items-center justify-center text-[#023F2F] mb-4">
            <User className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#023F2F]">
            Sign in to Access Dashboard
          </h2>
          <p className="text-xs text-gray-500 mt-2 mb-4">
            আপনার অর্ডার ট্র্যাক করতে এবং এই ডিভাইসের পূর্ববর্তী অ্যাক্টিভিটি দেখতে সাইন ইন করুন।
          </p>
          {activities.length > 0 && (
            <div className="w-full p-3 mb-5 rounded-xl bg-[#fbf6ea] border border-[#CD9D3B]/30 text-xs text-[#023F2F] font-semibold">
              আপনার ডিভাইসের {activities.length}টি ব্রাউজিং ও শপিং অ্যাক্টিভিটি ডেটাবেসে সংরক্ষিত আছে — সাইন ইন করলেই রিস্টোর হবে!
            </div>
          )}
          <Link
            href="/login"
            className="w-full h-11 flex items-center justify-center bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
          >
            Go to Sign In / Register
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f7faf8] text-[#141917] font-sans selection:bg-[#023F2F] selection:text-white w-full max-w-full overflow-x-hidden">
      <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
      <MobileNav
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 py-6 w-full">
        <nav className="flex items-center justify-between gap-2 text-xs text-gray-500 mb-5">
          <div className="flex items-center gap-1.5">
            <Link href="/" className="hover:text-[#023F2F] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-[#023F2F] font-semibold">
              My Account Dashboard
            </span>
          </div>
          <button
            type="button"
            onClick={() => void refreshBootstrap()}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#023F2F] hover:underline cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync</span>
          </button>
        </nav>

        {/* Profile Header Banner */}
        <div className="bg-gradient-to-r from-[#01291e] via-[#023F2F] to-[#06543f] text-white rounded-2xl p-5 sm:p-7 shadow-md relative overflow-hidden mb-6">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#CD9D3B] text-white flex items-center justify-center text-2xl font-black shadow-md shrink-0">
                {(displayUser.name || "U").charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {displayUser.name}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#CD9D3B]/20 text-[#f3d48c] border border-[#CD9D3B]/40 text-[10px] font-bold uppercase tracking-wider">
                    {displayUser.role === "admin"
                      ? "Store Admin"
                      : "Verified Customer"}
                  </span>
                </div>
                <p className="text-xs text-emerald-100/90">
                  {displayUser.email || displayUser.phone}
                </p>
                {displayUser.role === "admin" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 mt-1 px-3 py-1 rounded-lg bg-[#CD9D3B] hover:bg-[#b8892c] text-white text-[11px] font-bold transition-colors"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Open Admin Control Center →</span>
                  </Link>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl px-4 py-2.5 text-left">
                <span className="text-[10px] text-[#f3d48c] uppercase font-bold tracking-wider">
                  Total Orders
                </span>
                <p className="text-base font-black text-white">
                  {orders.length} Orders
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("activity")}
                className="bg-white/10 hover:bg-white/20 backdrop-blur-xs border border-white/15 rounded-xl px-4 py-2.5 text-left transition-colors cursor-pointer"
              >
                <span className="text-[10px] text-[#f3d48c] uppercase font-bold tracking-wider">
                  Saved Activity
                </span>
                <p className="text-base font-black text-white">
                  {activities.length} Logs
                </p>
              </button>

              <button
                type="button"
                onClick={() => setIsWishlistOpen(true)}
                className="bg-white/10 hover:bg-white/20 backdrop-blur-xs border border-white/15 rounded-xl px-4 py-2.5 text-left transition-colors cursor-pointer"
              >
                <span className="text-[10px] text-[#f3d48c] uppercase font-bold tracking-wider">
                  Wishlist
                </span>
                <p className="text-base font-black text-white">
                  {wishlist.length} Items
                </p>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-3 bg-white rounded-2xl p-3 border border-gray-200/80 shadow-xs space-y-1">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`w-full h-10 flex items-center gap-3 px-3.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === "overview"
                  ? "bg-[#023F2F] text-white shadow-xs"
                  : "text-gray-700 hover:bg-[#eff6f3]"
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Dashboard Overview</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("activity")}
              className={`w-full h-10 flex items-center justify-between px-3.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === "activity"
                  ? "bg-[#023F2F] text-white shadow-xs"
                  : "text-gray-700 hover:bg-[#eff6f3]"
              }`}
            >
              <div className="flex items-center gap-3">
                <History className="w-4 h-4 shrink-0" />
                <span>Restored Activity</span>
              </div>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                  activeTab === "activity"
                    ? "bg-white/20 text-white"
                    : "bg-[#eff6f3] text-[#023F2F] font-bold"
                }`}
              >
                {activities.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`w-full h-10 flex items-center justify-between px-3.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === "orders"
                  ? "bg-[#023F2F] text-white shadow-xs"
                  : "text-gray-700 hover:bg-[#eff6f3]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4 shrink-0" />
                <span>My Orders</span>
              </div>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                  activeTab === "orders"
                    ? "bg-white/20 text-white"
                    : "bg-[#eff6f3] text-[#023F2F] font-bold"
                }`}
              >
                {orders.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`w-full h-10 flex items-center gap-3 px-3.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === "settings"
                  ? "bg-[#023F2F] text-white shadow-xs"
                  : "text-gray-700 hover:bg-[#eff6f3]"
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Account Settings</span>
            </button>

            <div className="pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="w-full h-10 flex items-center gap-3 px-3.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors text-left cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-9 space-y-6">
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                  <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                    <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
                      <span>Total Orders</span>
                      <Package className="w-4 h-4 text-[#023F2F]" />
                    </div>
                    <p className="text-2xl font-black text-gray-900 mt-1.5">
                      {orders.length}
                    </p>
                    <span className="text-[11px] text-[#023F2F] font-semibold">
                      {activeOrdersCount} active in pipeline
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                    <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
                      <span>Tracked Activities</span>
                      <History className="w-4 h-4 text-[#CD9D3B]" />
                    </div>
                    <p className="text-2xl font-black text-[#023F2F] mt-1.5">
                      {activities.length}
                    </p>
                    <span className="text-[11px] text-gray-500">
                      Restored from PostgreSQL & device
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
                    <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
                      <span>Saved Wishlist</span>
                      <Heart className="w-4 h-4 text-[#CD9D3B]" />
                    </div>
                    <p className="text-2xl font-black text-gray-900 mt-1.5">
                      {wishlist.length} Items
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsWishlistOpen(true)}
                      className="text-[11px] text-[#023F2F] font-semibold hover:underline cursor-pointer"
                    >
                      Open Saved List →
                    </button>
                  </div>
                </div>

                {/* Recent Restored Activity Feed Preview */}
                <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        <History className="w-4 h-4 text-[#023F2F]" />
                        <span>Recent &amp; Restored Device Activity</span>
                      </h3>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        লগইন করার আগে এবং পরে আপনার দেখা প্রোডাক্ট, কার্ট ও সার্চ হিস্ট্রি
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("activity")}
                      className="text-xs font-semibold text-[#023F2F] hover:underline cursor-pointer"
                    >
                      View All ({activities.length})
                    </button>
                  </div>

                  {activities.length === 0 ? (
                    <p className="text-xs text-gray-400 py-4 text-center">
                      এখনো কোনো অ্যাক্টিভিটি রেকর্ড হয়নি। স্টোর ব্রাউজ করুন!
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {activities.slice(0, 5).map((act) => (
                        <div
                          key={act.id}
                          className="py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-[#eff6f3] flex items-center justify-center shrink-0">
                              {renderActivityIcon(act.actionType)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-gray-900 truncate">
                                {act.title}
                              </p>
                              <p className="text-[10px] text-gray-400">
                                {formatDate(act.createdAt)}
                              </p>
                            </div>
                          </div>
                          {act.product && (
                            <Link
                              href={`/product/${act.product.slug || act.product.id}`}
                              className="text-[11px] font-bold text-[#023F2F] hover:underline shrink-0"
                            >
                              View →
                            </Link>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Default Shipping Address Card */}
                <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#CD9D3B]" />
                      <span>Primary Delivery Address</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("settings")}
                      className="text-xs font-semibold text-[#023F2F] hover:underline cursor-pointer"
                    >
                      Edit Info
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-gray-800">
                    {displayUser.name} ({displayUser.phone || "No phone set"})
                  </p>
                  <p className="text-xs text-gray-500">
                    {displayUser.address ||
                      "এখনো ডেলিভারি ঠিকানা যুক্ত করা হয়নি। Settings থেকে ঠিকানা যোগ করুন।"}
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: FULL RESTORED DEVICE & ACCOUNT ACTIVITY LOGS */}
            {activeTab === "activity" && (
              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100">
                  <div>
                    <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                      <History className="w-4 h-4 text-[#023F2F]" />
                      <span>Complete Restored Device &amp; Account Activity</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      লগইন ছাড়া আপনি এই ডিভাইস থেকে যা দেখেছেন, সার্চ বা কার্ট করেছেন—সব ডেটাবেস থেকে রিস্টোর করে এখানে দেখানো হয়েছে।
                    </p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F]">
                    {activities.length} Events
                  </span>
                </div>

                {activities.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <p className="text-xs text-gray-500">
                      এখনো কোনো ব্রাউজিং অ্যাক্টিভিটি নেই।
                    </p>
                    <Link
                      href="/"
                      className="inline-flex h-9 px-5 items-center bg-[#023F2F] text-white text-xs font-bold rounded-lg"
                    >
                      Explore Store
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activities.map((act) => (
                      <div
                        key={act.id}
                        className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:border-[#023F2F]/30 transition-all flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {act.product ? (
                            <Link
                              href={`/product/${act.product.slug || act.product.id}`}
                              className="relative w-12 h-14 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0"
                            >
                              <SafeImage
                                src={act.product.image}
                                alt={act.product.name}
                                fill
                                sizes="48px"
                                className="object-cover object-top"
                              />
                            </Link>
                          ) : (
                            <div className="w-12 h-14 rounded-lg bg-[#eff6f3] flex items-center justify-center shrink-0">
                              {renderActivityIcon(act.actionType)}
                            </div>
                          )}

                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-gray-200 text-[#023F2F]">
                                {act.actionType.replace(/_/g, " ")}
                              </span>
                              <span className="text-[11px] text-gray-400">
                                {formatDate(act.createdAt)}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                              {act.title}
                            </p>
                          </div>
                        </div>

                        {act.product && (
                          <Link
                            href={`/product/${act.product.slug || act.product.id}`}
                            className="h-8 px-3 shrink-0 rounded-lg bg-[#023F2F] text-white text-[11px] font-bold flex items-center"
                          >
                            View Product
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: LIVE POSTGRESQL ORDERS */}
            {activeTab === "orders" && (
              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">
                      Order History ({filteredOrders.length})
                    </h3>
                    <p className="text-xs text-gray-500">
                      আপনার সকল অর্ডারের লাইভ স্ট্যাটাস ও বিস্তারিত তথ্য
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 bg-[#f4f7f5] p-1 rounded-xl text-xs">
                    {(["all", "active", "delivered"] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setOrderFilter(tab)}
                        className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition-all cursor-pointer ${
                          orderFilter === tab
                            ? "bg-white text-[#023F2F] shadow-2xs"
                            : "text-gray-500 hover:text-gray-900"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <p className="text-xs text-gray-500">
                      কোনো অর্ডার পাওয়া যায়নি।
                    </p>
                    <Link
                      href="/"
                      className="inline-flex h-9 px-5 items-center bg-[#023F2F] text-white text-xs font-bold rounded-lg"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((ord) => {
                      const badge = STATUS_STYLE[ord.status] || {
                        label: ord.status,
                        cls: "bg-gray-100 text-gray-700",
                      };
                      return (
                        <div
                          key={ord.id}
                          className="border border-gray-200 rounded-xl p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-gray-100">
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-black text-gray-900">
                                #{ord.orderNumber}
                              </span>
                              <span className="text-[11px] text-gray-500">
                                {formatDate(ord.createdAt)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                              <span className="text-sm font-extrabold text-[#023F2F]">
                                Tk {ord.grandTotal.toLocaleString()}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2.5">
                            {ord.items.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center gap-3"
                              >
                                <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                                  <SafeImage
                                    src={item.productImage}
                                    alt={item.productName}
                                    fill
                                    sizes="48px"
                                    className="object-cover object-top"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-bold text-gray-800 truncate">
                                    {item.productName}
                                  </p>
                                  <p className="text-[11px] text-gray-500">
                                    {item.selectedSize
                                      ? `Size: ${item.selectedSize} • `
                                      : ""}
                                    {item.selectedOption || ""} • Qty:{" "}
                                    {item.quantity} • Tk{" "}
                                    {item.unitPrice.toLocaleString()}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="pt-2.5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                            <span className="flex items-center gap-1.5">
                              <Truck className="w-3.5 h-3.5 text-[#023F2F]" />
                              {ord.courierName ||
                                (ord.deliveryZone === "dhaka"
                                  ? "Inside Dhaka Express"
                                  : "Outside Dhaka Courier")}{" "}
                              • {ord.paymentMethod.toUpperCase()}
                            </span>
                            <Link
                              href="/"
                              className="h-8 px-4 inline-flex items-center text-xs font-semibold text-white bg-[#023F2F] hover:bg-[#01291e] rounded-lg transition-colors"
                            >
                              Order Again
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: DATABASE-PERSISTED PROFILE SETTINGS */}
            {activeTab === "settings" && (
              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-7 shadow-xs space-y-6">
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    Profile &amp; Shipping Settings
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    আপনার যোগাযোগ ও ডেলিভারি ঠিকানা সরাসরি PostgreSQL ডেটাবেসে সংরক্ষণ করুন।
                  </p>
                </div>

                <form
                  onSubmit={handleSaveSettings}
                  className="space-y-4 max-w-xl"
                >
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={savedName}
                      onChange={(e) => setSavedName(e.target.value)}
                      className="w-full h-10 px-3 text-xs sm:text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Mobile Phone Number
                      </label>
                      <input
                        type="text"
                        value={savedPhone}
                        onChange={(e) => setSavedPhone(e.target.value)}
                        placeholder="+8801..."
                        className="w-full h-10 px-3 text-xs sm:text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={savedEmail}
                        onChange={(e) => setSavedEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-10 px-3 text-xs sm:text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Primary Delivery Address (Bangladesh)
                    </label>
                    <textarea
                      rows={2}
                      value={savedAddress}
                      onChange={(e) => setSavedAddress(e.target.value)}
                      placeholder="বাড়ি নম্বর, রোড, এলাকা ও জেলা লিখুন..."
                      className="w-full p-3 text-xs sm:text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Personal Note / Size Preference
                    </label>
                    <input
                      type="text"
                      value={savedBio}
                      onChange={(e) => setSavedBio(e.target.value)}
                      placeholder="e.g. Prefer size 52 abaya length"
                      className="w-full h-10 px-3 text-xs sm:text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:outline-none"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="h-10 px-6 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
                    >
                      {isSavingProfile && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      )}
                      <span>Save Profile Changes</span>
                    </button>
                  </div>
                </form>

                {/* Change Password Section */}
                <form
                  onSubmit={handleChangeCustomerPassword}
                  className="pt-6 border-t border-gray-200 space-y-4 max-w-xl"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-[#CD9D3B]" />
                      <span>Change Account Password</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowPwdFields((v) => !v)}
                      className="text-xs text-gray-500 hover:text-[#023F2F] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {showPwdFields ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOpen className="w-3.5 h-3.5" />
                      )}
                      <span>{showPwdFields ? "Hide" : "Show"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type={showPwdFields ? "text" : "password"}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Current password *"
                      className="h-10 px-3 text-xs bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:outline-none"
                    />
                    <input
                      type={showPwdFields ? "text" : "password"}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (min 6) *"
                      className="h-10 px-3 text-xs bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:outline-none"
                    />
                    <input
                      type={showPwdFields ? "text" : "password"}
                      required
                      minLength={6}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Confirm password *"
                      className="h-10 px-3 text-xs bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#023F2F] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingPassword}
                    className="h-10 px-6 bg-[#141917] hover:bg-black text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
                  >
                    {isSavingPassword && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>Update Password</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>

      <FloatingContact />
      <Footer />
    </div>
  );
}
