"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Layers,
  Palette,
  Package,
  Users,
  RefreshCw,
  ExternalLink,
  LogOut,
  ShieldAlert,
  TrendingUp,
  Gift,
  History,
  KeyRound,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { axiosInstance, extractApiErrorMessage } from "@/lib/axios";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { SiteConfig } from "@/types/ecommerce";
import type { ServerSessionUser } from "@/lib/server-auth";
import { AdminOverviewData } from "./adminTypes";
import { AdminBrandingTab } from "./AdminBrandingTab";
import { AdminLayoutTab } from "./AdminLayoutTab";
import { AdminCatalogTab } from "./AdminCatalogTab";
import { AdminOperationsTab } from "./AdminOperationsTab";
import { AdminAccountTab } from "./AdminAccountTab";

let cachedAdminOverview: AdminOverviewData | null = null;

type AdminTabKey =
  | "overview"
  | "operations"
  | "catalog"
  | "layout"
  | "branding"
  | "account";

export function AdminDashboardClient({
  initialVerifiedUser = null,
}: {
  initialVerifiedUser?: ServerSessionUser | null;
}) {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const {
    isSessionLoading,
    sessionNetworkError,
    retrySession,
    refreshBootstrap,
    showToast,
  } = useStore();
  const effectiveRole = user?.role || initialVerifiedUser?.role;
  const hasVerifiedIdentity = Boolean(
    (isAuthenticated && user) || initialVerifiedUser,
  );

  const [activeTab, setActiveTab] = useState<AdminTabKey>("overview");
  const [overview, setOverview] = useState<AdminOverviewData | null>(
    () => (hasVerifiedIdentity && effectiveRole === "admin" ? cachedAdminOverview : null),
  );
  const [isRefreshingOverview, setIsRefreshingOverview] = useState(false);
  const [hasFetchedInitial, setHasFetchedInitial] = useState(() =>
    Boolean(hasVerifiedIdentity && effectiveRole === "admin" && cachedAdminOverview),
  );
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setIsRefreshingOverview(true);
    try {
      const res = await axiosInstance.get("/admin/v1/overview");
      setErrorBanner(null);
      const next = res.data?.data || null;
      cachedAdminOverview = next;
      setOverview(next);
    } catch (err) {
      setErrorBanner(
        extractApiErrorMessage(err, "অ্যাডমিন তথ্য লোড করা যায়নি"),
      );
    } finally {
      setIsRefreshingOverview(false);
      setHasFetchedInitial(true);
    }
  }, []);

  useEffect(() => {
    if (!hasVerifiedIdentity) {
      cachedAdminOverview = null;
      return;
    }
    if (effectiveRole !== "admin") return;
    let active = true;
    axiosInstance
      .get("/admin/v1/overview")
      .then((res) => {
        if (!active) return;
        setErrorBanner(null);
        const next = res.data?.data || null;
        cachedAdminOverview = next;
        setOverview(next);
      })
      .catch((err) => {
        if (!active) return;
        setErrorBanner(
          extractApiErrorMessage(err, "অ্যাডমিন তথ্য লোড করা যায়নি"),
        );
      })
      .finally(() => {
        if (active) setHasFetchedInitial(true);
      });
    return () => {
      active = false;
    };
  }, [hasVerifiedIdentity, effectiveRole]);

  const isLoadingOverview =
    isRefreshingOverview ||
    (!hasFetchedInitial && effectiveRole === "admin");

  useEffect(() => {
    if (isSessionLoading || sessionNetworkError) return;
    if (!hasVerifiedIdentity) {
      router.replace("/login");
    } else if (effectiveRole !== "admin") {
      router.replace("/account");
    }
  }, [
    isSessionLoading,
    sessionNetworkError,
    hasVerifiedIdentity,
    effectiveRole,
    router,
  ]);

  const notifySuccess = (msg: string) => {
    showToast(msg, "success");
  };

  const triggerPublicCacheRevalidate = () => {
    void fetch("/api/revalidate", { method: "POST" }).catch(() => undefined);
  };

  const handleSaveSiteConfig = async (
    patch: Partial<SiteConfig>,
  ): Promise<boolean> => {
    setIsSavingConfig(true);
    setErrorBanner(null);
    try {
      await axiosInstance.patch("/admin/v1/site-config", patch);
      triggerPublicCacheRevalidate();
      await Promise.all([loadOverview(), refreshBootstrap()]);
      notifySuccess("সাইট সেটিংস ও ডেলিভারি কনফিগারেশন আপডেট হয়েছে!");
      return true;
    } catch (err) {
      showToast(extractApiErrorMessage(err), "error");
      return false;
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleAction = async (
    method: "post" | "patch" | "delete",
    url: string,
    body?: Record<string, unknown>,
    successMsg?: string,
  ): Promise<boolean> => {
    setErrorBanner(null);
    try {
      if (method === "post") await axiosInstance.post(url, body);
      else if (method === "patch") await axiosInstance.patch(url, body);
      else await axiosInstance.delete(url);

      triggerPublicCacheRevalidate();
      await Promise.all([loadOverview(), refreshBootstrap()]);
      if (successMsg) notifySuccess(successMsg);
      return true;
    } catch (err) {
      showToast(extractApiErrorMessage(err), "error");
      return false;
    }
  };

  if (
    (!hasVerifiedIdentity && isSessionLoading) ||
    (effectiveRole === "admin" && isLoadingOverview && !overview)
  ) {
    return (
      <div className="min-h-screen bg-[#f5f7f6] p-6 animate-pulse space-y-6">
        <div className="h-16 bg-white rounded-2xl max-w-7xl mx-auto" />
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-white rounded-2xl" />
          ))}
        </div>
        <div className="max-w-7xl mx-auto h-96 bg-white rounded-2xl" />
      </div>
    );
  }

  if (sessionNetworkError && !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f7faf8] p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 p-8 shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#eff6f3] text-[#023F2F] flex items-center justify-center mx-auto">
            <RefreshCw className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#023F2F]">
            সার্ভারের সাথে পুনঃসংযোগ হচ্ছে
          </h1>
          <p className="text-xs text-gray-500 leading-relaxed">
            আপনার অ্যাডমিন সেশন নিরাপদ আছে। নেটওয়ার্ক বা সার্ভার সাময়িকভাবে ব্যস্ত থাকায় তথ্য লোড করতে আবার চেষ্টা করুন।
          </p>
          <button
            type="button"
            onClick={() => void retrySession()}
            className="w-full h-10 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Connection</span>
          </button>
        </div>
      </div>
    );
  }

  if (!hasVerifiedIdentity || effectiveRole !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f7faf8] p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 p-8 shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-[#CD9D3B] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#023F2F]">
            Admin Access Required
          </h1>
          <p className="text-xs text-gray-500 leading-relaxed">
            এই অ্যাডমিন কন্ট্রোল প্যানেল ব্যবহার করতে অনুগ্রহ করে আপনার অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন ইন করুন।
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Link
              href="/login"
              className="flex-1 h-10 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-xl flex items-center justify-center"
            >
              Sign In as Admin
            </Link>
            <Link
              href="/"
              className="flex-1 h-10 border border-gray-300 text-gray-700 text-xs font-bold rounded-xl flex items-center justify-center"
            >
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{
    key: AdminTabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "operations", label: "Orders, Coupons & Users", icon: ShoppingBag },
    { key: "catalog", label: "Products & Categories", icon: Package },
    {
      key: "layout",
      label: "Navbar, Marquee & Sections",
      icon: Layers,
    },
    {
      key: "branding",
      label: "Logo, Delivery & Footer",
      icon: Palette,
    },
    {
      key: "account",
      label: "Account Settings",
      icon: KeyRound,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7f6] text-[#141917] flex flex-col">
      {/* Top Executive Admin Bar */}
      <header className="sticky top-0 z-40 bg-[#023F2F] text-white border-b border-[#01291e] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/">
              <BrandLogo variant="light" size="sm" compact />
            </Link>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold leading-tight flex items-center gap-2">
                <span>SMRI Full-Site Admin Panel</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#CD9D3B] text-white font-bold">
                  LIVE DB
                </span>
              </h1>
              <p className="text-[11px] text-emerald-100/80 hidden sm:block">
                লোগো, নেভবার, সাব-নেভ, ক্যাটাগরি, সেকশন, ডেলিভারি ও অর্ডার নিয়ন্ত্রণ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => void loadOverview()}
              className="h-9 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoadingOverview ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              href="/"
              className="h-9 px-3 rounded-lg bg-[#CD9D3B] hover:bg-[#b8892c] text-white font-bold flex items-center gap-1.5"
            >
              <span>Live Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace("/login");
              }}
              className="h-9 px-3 rounded-lg bg-white/10 hover:bg-red-600/80 text-white font-semibold flex items-center gap-1 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="bg-[#01291e]/60 border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar py-1.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`h-9 px-3.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-colors cursor-pointer ${
                    isActive
                      ? "bg-white text-[#023F2F] shadow-xs"
                      : "text-emerald-100 hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full space-y-5">
        {errorBanner && !overview && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
            {errorBanner}
          </div>
        )}

        {overview && activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Total Revenue</span>
                  <TrendingUp className="w-4 h-4 text-[#023F2F]" />
                </div>
                <p className="text-2xl font-black text-[#023F2F] mt-1.5">
                  Tk {overview.stats.totalRevenue.toLocaleString()}
                </p>
                <span className="text-[11px] text-gray-500">
                  Delivered: Tk {overview.stats.deliveredRevenue.toLocaleString()}
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Total Orders</span>
                  <ShoppingBag className="w-4 h-4 text-[#CD9D3B]" />
                </div>
                <p className="text-2xl font-black text-gray-900 mt-1.5">
                  {overview.stats.totalOrders}
                </p>
                <span className="text-[11px] text-amber-700 font-semibold">
                  {overview.stats.pendingOrders} pending confirmation
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Catalog Items</span>
                  <Package className="w-4 h-4 text-[#023F2F]" />
                </div>
                <p className="text-2xl font-black text-gray-900 mt-1.5">
                  {overview.stats.activeProducts}
                </p>
                <span className="text-[11px] text-gray-500">
                  Across {overview.stats.totalCategories} categories
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Customers &amp; Devices</span>
                  <Users className="w-4 h-4 text-[#CD9D3B]" />
                </div>
                <p className="text-2xl font-black text-gray-900 mt-1.5">
                  {overview.stats.totalUsers}
                </p>
                <span className="text-[11px] text-gray-500">
                  {overview.stats.guestDeviceCount} tracked device sessions
                </span>
              </div>
            </div>

            {/* Quick Storewide Free Delivery Toggle & Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#eff6f3] text-[#023F2F] flex items-center justify-center">
                    <Gift className="w-5 h-5 text-[#CD9D3B]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">
                      Storewide Free Delivery Toggle
                    </h3>
                    <p className="text-xs text-gray-500">
                      {overview.siteConfig.isFreeDeliveryAll
                        ? "বর্তমানে পুরো স্টোরে ফ্রি ডেলিভারি চলছে!"
                        : `ঢাকা Tk ${overview.siteConfig.deliveryFeeInsideDhaka} • বাইরে Tk ${overview.siteConfig.deliveryFeeOutsideDhaka}`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isSavingConfig}
                  onClick={() =>
                    void handleSaveSiteConfig({
                      isFreeDeliveryAll: !overview.siteConfig.isFreeDeliveryAll,
                    })
                  }
                  className={`h-9 px-4 rounded-xl text-xs font-bold text-white cursor-pointer shrink-0 ${
                    overview.siteConfig.isFreeDeliveryAll
                      ? "bg-[#CD9D3B] hover:bg-[#b8892c]"
                      : "bg-[#023F2F] hover:bg-[#01291e]"
                  }`}
                >
                  {overview.siteConfig.isFreeDeliveryAll
                    ? "Turn OFF Free"
                    : "Give Free All"}
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Quick Edit Any Site Part
                  </h3>
                  <p className="text-xs text-gray-500">
                    নেভবার, সাব-নেভ, মার্কি, ক্যাটাগরি, সেকশন বা ফুটার এডিট করুন
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab("layout")}
                    className="h-9 px-3.5 rounded-xl bg-[#eff6f3] text-[#023F2F] text-xs font-bold cursor-pointer"
                  >
                    Menus &amp; Sections
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("branding")}
                    className="h-9 px-3.5 rounded-xl bg-[#023F2F] text-white text-xs font-bold cursor-pointer"
                  >
                    Logo &amp; Footer
                  </button>
                </div>
              </div>
            </div>

            {/* Live Storewide Device & Customer Activity Feed */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                <History className="w-4 h-4 text-[#023F2F]" />
                <span>Live Guest Device &amp; Customer Activity Stream</span>
              </h3>
              <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto text-xs">
                {overview.recentActivities.map((act) => (
                  <div
                    key={act.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-[#eff6f3] text-[#023F2F] mr-2">
                        {act.actionType}
                      </span>
                      <span className="font-semibold text-gray-800">
                        {act.title}
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-400 shrink-0">
                      {act.user
                        ? act.user.displayName || act.user.firstName
                        : `Guest (${act.deviceId.slice(0, 8)}...)`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {overview && activeTab === "operations" && (
          <AdminOperationsTab
            orders={overview.orders}
            coupons={overview.coupons}
            questions={overview.questions}
            users={overview.users}
            onAction={handleAction}
          />
        )}

        {overview && activeTab === "catalog" && (
          <AdminCatalogTab
            categories={overview.categories}
            products={overview.products}
            reviews={overview.reviews}
            reviewInvites={overview.reviewInvites || []}
            onAction={handleAction}
          />
        )}

        {overview && activeTab === "layout" && (
          <AdminLayoutTab
            siteConfig={overview.siteConfig}
            navbarItems={overview.navbarItems}
            marquees={overview.marquees}
            heroSlides={overview.heroSlides}
            sections={overview.sections}
            categories={overview.categories}
            products={overview.products}
            onSaveSiteConfig={handleSaveSiteConfig}
            onAction={handleAction}
          />
        )}

        {overview && activeTab === "branding" && (
          <AdminBrandingTab
            siteConfig={overview.siteConfig}
            onSaveSiteConfig={handleSaveSiteConfig}
            isSaving={isSavingConfig}
          />
        )}

        {activeTab === "account" && <AdminAccountTab />}
      </main>
    </div>
  );
}
