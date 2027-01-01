"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  SlidersHorizontal,
  X,
  Search,
  Heart,
  Eye,
  ShoppingCart,
  Star,
  Sparkles,
  Check,
  RotateCcw,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { ProductCard } from "@/components/home/ProductCard";
import { SafeImage } from "@/components/ui/SafeImage";

const QuickViewModal = dynamic(
  () =>
    import("@/components/home/QuickViewModal").then((m) => m.QuickViewModal),
  { ssr: false },
);
import { useStore } from "@/context/StoreContext";
import { useCart } from "@/context/CartContext";
import { axiosInstance } from "@/lib/axios";
import { Product } from "@/types/ecommerce";
import {
  buildUserInterestProfile,
  compareProductsByEngagement,
  getSmartRecommendations,
  scoreProductSearchMatch,
  sortProductsByEngagement,
} from "@/lib/smartRecommendations";

type ViewLayoutMode = "list" | "grid2" | "grid3" | "grid4" | "grid5" | "grid6";
type ShopSortValue =
  | "smart"
  | "best_selling"
  | "price_asc"
  | "price_desc"
  | "rating"
  | "newest";

export function ShopCatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    products: storeProducts,
    categories,
    activities,
    cart,
    orders,
    siteConfig,
    trackActivity,
  } = useStore();
  const { wishlist, toggleWishlist, isWishlisted, addToCart } = useCart();

  // Derive live filter state from URL params
  const urlQuery = searchParams.get("q") || "";
  const urlCategory = searchParams.get("category") || "all";
  const urlCollection = searchParams.get("collection") || "all"; // all | new | top-selling | featured
  const urlSort = (searchParams.get("sort") as ShopSortValue) || "best_selling";
  const urlMinPrice = searchParams.get("minPrice") || "";
  const urlMaxPrice = searchParams.get("maxPrice") || "";
  const urlInStock = searchParams.get("inStock") === "true";
  const urlSize = searchParams.get("size") || "";

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewLayoutMode>("grid4");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null,
  );

  // Filter Drawer Draft state (mirrors current URL filters when opened)
  const [draftQuery, setDraftQuery] = useState(urlQuery);
  const [draftCategory, setDraftCategory] = useState(urlCategory);
  const [draftCollection, setDraftCollection] = useState(urlCollection);
  const [draftMinPrice, setDraftMinPrice] = useState(urlMinPrice);
  const [draftMaxPrice, setDraftMaxPrice] = useState(urlMaxPrice);
  const [draftInStock, setDraftInStock] = useState(urlInStock);
  const [draftSize, setDraftSize] = useState(urlSize);

  const [backendProducts, setBackendProducts] = useState<Product[] | null>(
    null,
  );
  const [loadedSignature, setLoadedSignature] = useState<string>("");

  const querySignature = `${urlQuery}|${urlCategory}|${urlCollection}|${urlSort}|${urlMinPrice}|${urlMaxPrice}|${urlInStock}|${urlSize}`;
  const isFetchingBackend = loadedSignature !== querySignature;

  const pushShopParams = (overrides: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(overrides).forEach(([k, v]) => {
      if (!v || v === "all" || v === "false") next.delete(k);
      else next.set(k, v);
    });
    const qs = next.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  // Query backend /store/v1/products whenever filters/sort change
  useEffect(() => {
    let active = true;
    const params: Record<string, string> = {
      sort: urlSort,
    };
    if (urlCategory && urlCategory !== "all") params.category = urlCategory;
    if (urlQuery.trim()) params.search = urlQuery.trim();
    if (urlCollection === "new") params.isNew = "true";
    if (urlCollection === "top-selling") params.isTopSelling = "true";
    if (urlCollection === "featured") params.isFeatured = "true";
    if (urlInStock) params.inStock = "true";
    if (urlMinPrice && Number(urlMinPrice) > 0) params.minPrice = urlMinPrice;
    if (urlMaxPrice && Number(urlMaxPrice) > 0) params.maxPrice = urlMaxPrice;
    if (urlSize) params.size = urlSize;

    axiosInstance
      .get("/store/v1/products", { params })
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res.data?.data)) {
          setBackendProducts(res.data.data);
        }
      })
      .catch(() => {
        // Fallback gracefully to in-memory catalog filter
      })
      .finally(() => {
        if (active) setLoadedSignature(querySignature);
      });

    return () => {
      active = false;
    };
  }, [
    querySignature,
    urlQuery,
    urlCategory,
    urlCollection,
    urlSort,
    urlMinPrice,
    urlMaxPrice,
    urlInStock,
    urlSize,
  ]);

  // Fast client-computed preview while backend response loads
  const fallbackFiltered = useMemo(() => {
    const q = urlQuery.trim().toLowerCase();
    const minP = urlMinPrice ? Number(urlMinPrice) : null;
    const maxP = urlMaxPrice ? Number(urlMaxPrice) : null;

    const list = storeProducts.filter((p) => {
      if (p.isActive === false) return false;
      if (urlInStock && p.inStock === false) return false;
      if (urlCategory !== "all") {
        const slugMatch = (p.categorySlug || "").toLowerCase() === urlCategory.toLowerCase();
        const nameMatch = (p.category || "").toLowerCase().includes(urlCategory.replace(/-/g, " ").toLowerCase());
        if (!slugMatch && !nameMatch) return false;
      }
      if (urlCollection === "new" && !p.isNew) return false;
      if (urlCollection === "top-selling" && !p.isTopSelling && !p.isFeatured) return false;
      if (urlCollection === "featured" && !p.isFeatured) return false;
      if (minP !== null && !Number.isNaN(minP) && p.price < minP) return false;
      if (maxP !== null && !Number.isNaN(maxP) && p.price > maxP) return false;
      if (urlSize && !(p.sizes || []).includes(urlSize)) return false;
      if (q) {
        if (scoreProductSearchMatch(p, q) <= 0) return false;
      }
      return true;
    });

    const sortWithRelevance = (arr: Product[]) => {
      if (!q) return arr;
      return [...arr].sort(
        (a, b) =>
          scoreProductSearchMatch(b, q) - scoreProductSearchMatch(a, q) ||
          compareProductsByEngagement(a, b),
      );
    };

    if (urlSort === "price_asc") return [...list].sort((a, b) => a.price - b.price);
    if (urlSort === "price_desc") return [...list].sort((a, b) => b.price - a.price);
    if (urlSort === "rating" || urlSort === "best_selling") {
      if (q) return sortWithRelevance(list);
      return sortProductsByEngagement(list);
    }
    return sortWithRelevance(list);
  }, [
    storeProducts,
    urlQuery,
    urlCategory,
    urlCollection,
    urlInStock,
    urlMinPrice,
    urlMaxPrice,
    urlSize,
    urlSort,
  ]);

  const displayedProducts = backendProducts ?? fallbackFiltered;

  const interestProfile = useMemo(
    () =>
      buildUserInterestProfile({
        activities,
        products: storeProducts,
        wishlist,
        cart,
        orders,
      }),
    [activities, storeProducts, wishlist, cart, orders],
  );

  const personalizedRecs = useMemo(
    () =>
      getSmartRecommendations({
        products: storeProducts,
        activities,
        wishlist,
        cart,
        orders,
        limit: 4,
      }),
    [storeProducts, activities, wishlist, cart, orders],
  );

  const activeFilterCount = [
    urlQuery.trim() !== "",
    urlCategory !== "all",
    urlCollection !== "all",
    Boolean(urlMinPrice || urlMaxPrice),
    urlInStock,
    Boolean(urlSize),
  ].filter(Boolean).length;

  const openFilterDrawer = () => {
    setDraftQuery(urlQuery);
    setDraftCategory(urlCategory);
    setDraftCollection(urlCollection);
    setDraftMinPrice(urlMinPrice);
    setDraftMaxPrice(urlMaxPrice);
    setDraftInStock(urlInStock);
    setDraftSize(urlSize);
    setIsFilterOpen(true);
  };

  const applyDrawerFilters = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftQuery.trim().length >= 2 && draftQuery.trim() !== urlQuery.trim()) {
      void trackActivity({
        actionType: "SEARCH",
        title: `সার্চ করেছেন: "${draftQuery.trim()}"`,
        metadata: { query: draftQuery.trim() },
      });
    }
    pushShopParams({
      q: draftQuery.trim() || null,
      category: draftCategory !== "all" ? draftCategory : null,
      collection: draftCollection !== "all" ? draftCollection : null,
      minPrice: draftMinPrice || null,
      maxPrice: draftMaxPrice || null,
      inStock: draftInStock ? "true" : null,
      size: draftSize || null,
    });
    setIsFilterOpen(false);
  };

  const clearAllFilters = () => {
    setDraftQuery("");
    setDraftCategory("all");
    setDraftCollection("all");
    setDraftMinPrice("");
    setDraftMaxPrice("");
    setDraftInStock(false);
    setDraftSize("");
    router.replace("/shop", { scroll: false });
    setIsFilterOpen(false);
  };

  const gridColsClass =
    viewMode === "grid2"
      ? "grid-cols-2"
      : viewMode === "grid3"
        ? "grid-cols-2 sm:grid-cols-3"
        : viewMode === "grid5"
          ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          : viewMode === "grid6"
            ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
            : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";

  const visibleCategories = Array.from(
    new Map(
      categories
        .filter((c) => c.isActive !== false)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        .map((c) => [c.slug || c.id, c]),
    ).values(),
  );
  const activeCatObj = visibleCategories.find((c) => c.slug === urlCategory);

  const activeCatalogProducts = useMemo(
    () => storeProducts.filter((p) => p.isActive !== false),
    [storeProducts],
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of activeCatalogProducts) {
      const slug = (p.categorySlug || "").trim();
      if (slug) map.set(slug, (map.get(slug) || 0) + 1);
    }
    return map;
  }, [activeCatalogProducts]);

  const dynamicSizeOptions = useMemo(() => {
    const pool =
      draftCategory && draftCategory !== "all"
        ? activeCatalogProducts.filter(
            (p) =>
              (p.categorySlug || "").toLowerCase() ===
                draftCategory.toLowerCase() ||
              (p.category || "")
                .toLowerCase()
                .includes(draftCategory.replace(/-/g, " ").toLowerCase()),
          )
        : activeCatalogProducts;
    const sizeSet = new Set<string>();
    for (const p of pool.length > 0 ? pool : activeCatalogProducts) {
      for (const s of p.sizes || []) {
        const clean = s.trim();
        if (clean) sizeSet.add(clean);
      }
    }
    return Array.from(sizeSet);
  }, [activeCatalogProducts, draftCategory]);

  const dynamicFabricOptions = useMemo(() => {
    const pool =
      draftCategory && draftCategory !== "all"
        ? activeCatalogProducts.filter(
            (p) =>
              (p.categorySlug || "").toLowerCase() ===
                draftCategory.toLowerCase() ||
              (p.category || "")
                .toLowerCase()
                .includes(draftCategory.replace(/-/g, " ").toLowerCase()),
          )
        : activeCatalogProducts;
    const fabSet = new Set<string>();
    for (const p of pool.length > 0 ? pool : activeCatalogProducts) {
      const fab = (p.fabric || "").trim();
      if (fab) fabSet.add(fab);
    }
    return Array.from(fabSet).slice(0, 8);
  }, [activeCatalogProducts, draftCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141917] w-full max-w-full overflow-x-hidden">
      <Header
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        activeCategory={urlCategory}
      />

      <MobileNav
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}

      {/* Slide-Over Filter Drawer */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            onClick={() => setIsFilterOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-full max-w-sm bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-left duration-200">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#023F2F]" />
                <h2 className="text-sm font-bold text-gray-900">
                  Filter Products
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500 cursor-pointer"
                aria-label="Close Filter Drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={applyDrawerFilters}
              className="flex-1 overflow-y-auto p-5 space-y-6 text-xs"
            >
              {/* Keyword Search inside Filter */}
              <div className="space-y-1.5">
                <label className="block font-bold text-gray-800">
                  Keyword Search
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={draftQuery}
                    onChange={(e) => setDraftQuery(e.target.value)}
                    placeholder="যেমন: Sabiha, Dubai Cherry, Tote Bag..."
                    className="w-full h-9 pl-8 pr-3 bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-[#023F2F] focus:outline-none"
                  />
                </div>
              </div>

              {/* Category Filter (All Categories + Real Counts) */}
              <div className="space-y-2">
                <label className="block font-bold text-gray-800">
                  Category
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDraftCategory("all")}
                    className={`px-3 py-1.5 rounded-lg font-semibold border cursor-pointer transition-colors ${
                      draftCategory === "all"
                        ? "bg-[#023F2F] text-white border-[#023F2F]"
                        : "bg-white text-gray-700 border-gray-200 hover:border-[#023F2F]"
                    }`}
                  >
                    All Categories ({activeCatalogProducts.length})
                  </button>
                  {visibleCategories.map((cat) => {
                    const count =
                      categoryCounts.get(cat.slug) ?? cat._count?.products ?? 0;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setDraftCategory(cat.slug)}
                        className={`px-3 py-1.5 rounded-lg font-semibold border cursor-pointer transition-colors ${
                          draftCategory === cat.slug
                            ? "bg-[#023F2F] text-white border-[#023F2F]"
                            : "bg-white text-gray-700 border-gray-200 hover:border-[#023F2F]"
                        }`}
                      >
                        {cat.name} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Collection Filter */}
              <div className="space-y-2">
                <label className="block font-bold text-gray-800">
                  Collection Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: "all", label: "All Collections" },
                    { key: "new", label: "New Arrivals" },
                    { key: "top-selling", label: "Top Selling" },
                    { key: "featured", label: "Featured" },
                  ].map((col) => (
                    <button
                      key={col.key}
                      type="button"
                      onClick={() => setDraftCollection(col.key)}
                      className={`h-8 px-3 rounded-lg font-semibold border cursor-pointer ${
                        draftCollection === col.key
                          ? "bg-[#eff6f3] text-[#023F2F] border-[#023F2F]"
                          : "bg-white text-gray-600 border-gray-200"
                      }`}
                    >
                      {col.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-2">
                <label className="block font-bold text-gray-800">
                  Price Range (Tk)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { min: "", max: "", label: "All" },
                    { min: "", max: "1000", label: "Under 1,000" },
                    { min: "1000", max: "1500", label: "1,000 – 1,500" },
                    { min: "1500", max: "", label: "1,500+" },
                  ].map((p) => {
                    const active =
                      draftMinPrice === p.min && draftMaxPrice === p.max;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          setDraftMinPrice(p.min);
                          setDraftMaxPrice(p.max);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                          active
                            ? "bg-[#023F2F] text-white border-[#023F2F]"
                            : "bg-white text-gray-600 border-gray-200"
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <input
                    type="number"
                    min={0}
                    value={draftMinPrice}
                    onChange={(e) => setDraftMinPrice(e.target.value)}
                    placeholder="Min Tk"
                    className="h-9 px-2.5 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="number"
                    min={0}
                    value={draftMaxPrice}
                    onChange={(e) => setDraftMaxPrice(e.target.value)}
                    placeholder="Max Tk"
                    className="h-9 px-2.5 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Size Selector (Dynamic from Products) */}
              {dynamicSizeOptions.length > 0 && (
                <div className="space-y-2">
                  <label className="block font-bold text-gray-800">Size</label>
                  <div className="flex flex-wrap gap-1.5">
                    {dynamicSizeOptions.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setDraftSize(draftSize === sz ? "" : sz)}
                        className={`h-8 px-3 rounded-lg font-semibold border cursor-pointer transition-colors ${
                          draftSize === sz
                            ? "bg-[#023F2F] text-white border-[#023F2F]"
                            : "bg-white text-gray-700 border-gray-200 hover:border-[#023F2F]"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Fabric / Material Filter (Dynamic from Products) */}
              {dynamicFabricOptions.length > 0 && (
                <div className="space-y-2">
                  <label className="block font-bold text-gray-800">
                    Fabric / Material
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {dynamicFabricOptions.map((fab) => {
                      const active =
                        draftQuery.trim().toLowerCase() === fab.toLowerCase();
                      return (
                        <button
                          key={fab}
                          type="button"
                          onClick={() => setDraftQuery(active ? "" : fab)}
                          className={`px-2.5 py-1.5 rounded-lg font-semibold border cursor-pointer transition-colors ${
                            active
                              ? "bg-[#023F2F] text-white border-[#023F2F]"
                              : "bg-white text-gray-700 border-gray-200 hover:border-[#023F2F]"
                          }`}
                        >
                          {fab}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Availability */}
              <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200 cursor-pointer">
                <span className="font-bold text-gray-800">
                  In Stock Products Only
                </span>
                <input
                  type="checkbox"
                  checked={draftInStock}
                  onChange={(e) => setDraftInStock(e.target.checked)}
                  className="accent-[#023F2F] w-4 h-4"
                />
              </label>
            </form>

            <div className="p-4 border-t border-gray-200 grid grid-cols-2 gap-2.5 bg-gray-50">
              <button
                type="button"
                onClick={clearAllFilters}
                className="h-10 rounded-xl border border-gray-300 bg-white text-xs font-bold text-gray-700 hover:bg-gray-100 cursor-pointer flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All</span>
              </button>
              <button
                type="button"
                onClick={(e) => applyDrawerFilters(e)}
                className="h-10 rounded-xl bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold cursor-pointer flex items-center justify-center gap-1"
              >
                <Check className="w-3.5 h-3.5 text-[#CD9D3B]" />
                <span>Apply Filter</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Catalog Toolbar + Grid */}
      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 w-full space-y-5">
        {/* Title & Active Filter Summary */}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#023F2F]">
              {urlQuery.trim()
                ? `Search: "${urlQuery.trim()}"`
                : activeCatObj
                  ? activeCatObj.name
                  : urlCollection === "new"
                    ? "New Arrivals"
                    : urlCollection === "top-selling"
                      ? "Top Selling Collections"
                      : "All Products Catalog"}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              {displayedProducts.length} টি প্রোডাক্ট পাওয়া গেছে
              {isFetchingBackend ? " • আপডেট হচ্ছে..." : ""}
            </p>
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-bold text-[#023F2F] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear All Filters ({activeFilterCount})</span>
            </button>
          )}
        </div>

        {/* One-Click Quick Category Bar (Always Shows All Active Categories + Counts) */}
        {visibleCategories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs">
            <button
              type="button"
              onClick={() => pushShopParams({ category: null })}
              className={`h-8 px-3.5 rounded-lg font-bold border whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                urlCategory === "all"
                  ? "bg-[#023F2F] text-white border-[#023F2F] shadow-2xs"
                  : "bg-white text-gray-700 border-gray-200 hover:border-[#023F2F] hover:text-[#023F2F]"
              }`}
            >
              All Categories ({activeCatalogProducts.length})
            </button>
            {visibleCategories.map((cat) => {
              const count =
                categoryCounts.get(cat.slug) ?? cat._count?.products ?? 0;
              const isSelected = urlCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    pushShopParams({ category: isSelected ? null : cat.slug })
                  }
                  className={`h-8 px-3.5 rounded-lg font-bold border whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                    isSelected
                      ? "bg-[#023F2F] text-white border-[#023F2F] shadow-2xs"
                      : "bg-white text-gray-700 border-gray-200 hover:border-[#023F2F] hover:text-[#023F2F]"
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* Minimal Toolbar Row: Filter Button (Left) | View Mode Switcher (Center) | Sort Dropdown (Right) */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 border-t border-b border-gray-100">
          <button
            type="button"
            onClick={openFilterDrawer}
            className="h-9 px-3.5 rounded-lg border border-gray-200 hover:border-[#023F2F] bg-white text-xs font-bold text-gray-800 inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#023F2F]" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-[#023F2F] text-white text-[10px] leading-none">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Layout / Column Mode Icons (List, 2-col, 3-col, 4-col, 5-col, 6-col) */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List View"
              aria-label="List View"
              className={`h-8 px-2 rounded-lg border flex items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                viewMode === "list"
                  ? "border-[#023F2F] bg-[#eff6f3] text-[#023F2F]"
                  : "border-gray-200 text-gray-400 hover:text-gray-700"
              }`}
            >
              <span className="flex flex-col gap-[2px] w-3.5">
                <span className="h-[2px] w-full bg-current" />
                <span className="h-[2px] w-full bg-current" />
                <span className="h-[2px] w-full bg-current" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("grid2")}
              title="2 Columns"
              aria-label="2 Columns Grid"
              className={`h-8 px-2 rounded-lg border flex items-center gap-0.5 cursor-pointer transition-colors ${
                viewMode === "grid2"
                  ? "border-[#023F2F] bg-[#eff6f3] text-[#023F2F]"
                  : "border-gray-200 text-gray-400 hover:text-gray-700"
              }`}
            >
              <span className="w-1.5 h-3.5 bg-current rounded-[1px]" />
              <span className="w-1.5 h-3.5 bg-current rounded-[1px]" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("grid3")}
              title="3 Columns"
              aria-label="3 Columns Grid"
              className={`hidden sm:flex h-8 px-2 rounded-lg border items-center gap-0.5 cursor-pointer transition-colors ${
                viewMode === "grid3"
                  ? "border-[#023F2F] bg-[#eff6f3] text-[#023F2F]"
                  : "border-gray-200 text-gray-400 hover:text-gray-700"
              }`}
            >
              <span className="w-1.5 h-3.5 bg-current rounded-[1px]" />
              <span className="w-1.5 h-3.5 bg-current rounded-[1px]" />
              <span className="w-1.5 h-3.5 bg-current rounded-[1px]" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("grid4")}
              title="4 Columns"
              aria-label="4 Columns Grid"
              className={`hidden lg:flex h-8 px-2 rounded-lg border items-center gap-0.5 cursor-pointer transition-colors ${
                viewMode === "grid4"
                  ? "border-[#023F2F] bg-[#eff6f3] text-[#023F2F]"
                  : "border-gray-200 text-gray-400 hover:text-gray-700"
              }`}
            >
              <span className="w-1.5 h-3.5 bg-current rounded-[1px]" />
              <span className="w-1.5 h-3.5 bg-current rounded-[1px]" />
              <span className="w-1.5 h-3.5 bg-current rounded-[1px]" />
              <span className="w-1.5 h-3.5 bg-current rounded-[1px]" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("grid5")}
              title="5 Columns"
              aria-label="5 Columns Grid"
              className={`hidden lg:flex h-8 px-2 rounded-lg border items-center gap-0.5 cursor-pointer transition-colors ${
                viewMode === "grid5"
                  ? "border-[#023F2F] bg-[#eff6f3] text-[#023F2F]"
                  : "border-gray-200 text-gray-400 hover:text-gray-700"
              }`}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="w-1 h-3.5 bg-current rounded-[1px]" />
              ))}
            </button>

            <button
              type="button"
              onClick={() => setViewMode("grid6")}
              title="6 Columns"
              aria-label="6 Columns Grid"
              className={`hidden lg:flex h-8 px-2 rounded-lg border items-center gap-0.5 cursor-pointer transition-colors ${
                viewMode === "grid6"
                  ? "border-[#023F2F] bg-[#eff6f3] text-[#023F2F]"
                  : "border-gray-200 text-gray-400 hover:text-gray-700"
              }`}
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span key={i} className="w-1 h-3.5 bg-current rounded-[1px]" />
              ))}
            </button>
          </div>

          <select
            value={urlSort}
            onChange={(e) => pushShopParams({ sort: e.target.value })}
            aria-label="Sort products"
            className="h-9 px-3.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#023F2F] cursor-pointer"
          >
            <option value="best_selling">Popular &amp; Top Reviewed</option>
            <option value="smart">Recommended (আপনার পছন্দ)</option>
            <option value="price_asc">Price, low to high</option>
            <option value="price_desc">Price, high to low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest first</option>
          </select>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {urlCategory !== "all" && (
              <button
                type="button"
                onClick={() => pushShopParams({ category: null })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F] font-semibold cursor-pointer"
              >
                <span>Category: {activeCatObj?.name || urlCategory}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {urlCollection !== "all" && (
              <button
                type="button"
                onClick={() => pushShopParams({ collection: null })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F] font-semibold cursor-pointer"
              >
                <span>Collection: {urlCollection}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {urlQuery.trim() && (
              <button
                type="button"
                onClick={() => pushShopParams({ q: null })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F] font-semibold cursor-pointer"
              >
                <span>Search: {urlQuery.trim()}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {(urlMinPrice || urlMaxPrice) && (
              <button
                type="button"
                onClick={() =>
                  pushShopParams({ minPrice: null, maxPrice: null })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F] font-semibold cursor-pointer"
              >
                <span>
                  Price: {urlMinPrice || "0"} – {urlMaxPrice || "Any"} Tk
                </span>
                <X className="w-3 h-3" />
              </button>
            )}
            {urlSize && (
              <button
                type="button"
                onClick={() => pushShopParams({ size: null })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F] font-semibold cursor-pointer"
              >
                <span>Size: {urlSize}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {urlInStock && (
              <button
                type="button"
                onClick={() => pushShopParams({ inStock: null })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F] font-semibold cursor-pointer"
              >
                <span>In Stock Only</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        {/* Product Results: List View OR Responsive Grid View */}
        {displayedProducts.length === 0 ? (
          <div className="py-14 text-center rounded-2xl border border-dashed border-gray-200 bg-[#f9fbfa] space-y-3">
            <p className="text-base font-bold text-gray-800">
              এই ফিল্টারে কোনো প্রোডাক্ট পাওয়া যায়নি।
            </p>
            <p className="text-xs text-gray-500">
              অন্য ক্যাটাগরি বা প্রাইস রেঞ্জ সিলেক্ট করে দেখুন।
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="h-9 px-5 rounded-lg bg-[#023F2F] text-white text-xs font-bold cursor-pointer"
            >
              সব প্রোডাক্ট দেখুন
            </button>
          </div>
        ) : viewMode === "list" ? (
          <div className="space-y-4">
            {displayedProducts.map((p) => {
              const wished = isWishlisted(p.id);
              const detailHref = `/product/${p.slug || p.id}`;
              return (
                <div
                  key={p.id}
                  className="bg-white border border-gray-200/90 hover:border-[#023F2F]/40 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-4 shadow-2xs hover:shadow-md transition-all"
                >
                  <Link
                    href={detailHref}
                    className="relative w-full sm:w-36 md:w-44 aspect-[4/4.2] sm:aspect-[3/3.6] rounded-xl overflow-hidden bg-gray-100 shrink-0 group"
                  >
                    <SafeImage
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="180px"
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                    {Boolean(p.discountPercentage) && (
                      <span
                        className="absolute top-2 right-2 text-white text-[10px] font-bold px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: siteConfig.accentColor || "#CD9D3B",
                        }}
                      >
                        -{p.discountPercentage}%
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        void toggleWishlist(p.id);
                      }}
                      className={`absolute top-2 left-2 w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer ${
                        wished
                          ? "bg-[#023F2F] text-white"
                          : "bg-white/90 text-gray-500 hover:text-[#023F2F]"
                      }`}
                      aria-label="Wishlist"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${wished ? "fill-white" : ""}`}
                      />
                    </button>
                  </Link>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                      <span className="px-2 py-0.5 rounded bg-[#eff6f3] text-[#023F2F] font-semibold">
                        {p.category}
                      </span>
                      {p.fabric && <span>{p.fabric}</span>}
                      {(p.reviewsCount ?? p.reviews?.length ?? 0) > 0 &&
                        (p.rating ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#CD9D3B] font-bold">
                            <span className="inline-flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((starIdx) => (
                                <Star
                                  key={starIdx}
                                  className={`w-3 h-3 ${
                                    starIdx <= Math.round(p.rating || 0)
                                      ? "fill-[#CD9D3B] text-[#CD9D3B]"
                                      : "text-gray-300"
                                  }`}
                                />
                              ))}
                            </span>
                            <span className="text-[#141917]">
                              {(p.rating || 0).toFixed(1)}
                            </span>
                            <span className="text-gray-400 font-normal">
                              ({p.reviewsCount ?? p.reviews?.length ?? 0})
                            </span>
                          </span>
                        )}
                    </div>

                    <Link href={detailHref} className="block">
                      <h3 className="text-sm sm:text-base font-bold text-gray-900 hover:text-[#023F2F] transition-colors">
                        {p.name}
                      </h3>
                    </Link>

                    <div className="text-sm font-extrabold text-[#023F2F]">
                      {p.priceMax ? (
                        <span>
                          Tk {p.price.toLocaleString()} - Tk{" "}
                          {p.priceMax.toLocaleString()}
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          {p.originalPrice && (
                            <span className="text-xs text-gray-400 line-through font-normal">
                              Tk {p.originalPrice.toLocaleString()}
                            </span>
                          )}
                          <span>Tk {p.price.toLocaleString()}</span>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                      {p.description ||
                        p.bengaliHighlights?.slice(0, 3).join(" • ") ||
                        "প্রিমিয়াম ফেব্রিক ও নিখুঁত সেলাইয়ের গ্যারান্টি।"}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                    <Link
                      href={detailHref}
                      className="h-10 px-6 rounded-lg bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold inline-flex items-center justify-center transition-colors whitespace-nowrap"
                    >
                      Choose options
                    </Link>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(p)}
                        className="h-8 px-2.5 rounded-lg border border-gray-200 hover:border-[#023F2F] text-[11px] font-semibold text-gray-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#CD9D3B]" />
                        <span>Quick View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void addToCart(p, 1)}
                        className="h-8 px-2.5 rounded-lg border border-gray-200 hover:border-[#023F2F] text-[11px] font-semibold text-[#023F2F] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Add Cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className={`grid ${gridColsClass} gap-3 sm:gap-4 md:gap-5 items-stretch`}>
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={(p) => setQuickViewProduct(p)}
                compact={viewMode === "grid5" || viewMode === "grid6"}
              />
            ))}
          </div>
        )}

        {/* Personalized Activity Recommendation Strip at Bottom */}
        {interestProfile.hasSignals && personalizedRecs.length > 0 && (
          <section className="pt-8 border-t border-gray-100 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#CD9D3B]" />
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#023F2F]">
                  Picked Based on Your Activity &amp; Searches
                </h2>
              </div>
              <span className="text-[11px] text-gray-400 hidden sm:inline">
                আপনার সার্চ ও ব্রাউজিং থেকে সাজেস্টেড
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 items-stretch">
              {personalizedRecs.map(({ product }) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(p) => setQuickViewProduct(p)}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <FloatingContact />
      <Footer />
    </div>
  );
}
