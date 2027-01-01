"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  LogOut,
  Package,
  ShieldCheck,
  ChevronDown,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { SafeImage } from "@/components/ui/SafeImage";
import { filterAndSortProducts } from "@/lib/smartRecommendations";

interface HeaderProps {
  onSearch?: (query: string) => void;
  onOpenMobileMenu?: () => void;
  activeCategory?: string;
  onSelectCategory?: (category: string) => void;
}

export function Header({
  onSearch,
  onOpenMobileMenu,
  activeCategory = "all",
  onSelectCategory,
}: HeaderProps) {
  const router = useRouter();
  const { totalItems, wishlist, setIsCartOpen, setIsWishlistOpen } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const {
    navbarItems,
    sections,
    categories,
    orders,
    siteConfig,
    isBootstrapping,
    trackActivity,
    products,
    activities,
    cart,
    searchFilters,
    setSearchFilters,
    resetSearchFilters,
  } = useStore();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const accountTarget =
      isAuthenticated && user
        ? user.role === "admin"
          ? "/admin"
          : "/account"
        : "/login";
    router.prefetch(accountTarget);
    router.prefetch("/shop");
  }, [router, isAuthenticated, user]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
      if (
        searchPanelRef.current &&
        !searchPanelRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const searchTerm = searchFilters.query;

  const updateQuery = (nextQuery: string) => {
    setSearchFilters((prev) => ({ ...prev, query: nextQuery }));
    if (onSearch) onSearch(nextQuery);
  };

  const logSearchQuery = (q: string) => {
    const clean = q.trim();
    if (clean.length >= 2) {
      void trackActivity({
        actionType: "SEARCH",
        title: `সার্চ করেছেন: "${clean}"`,
        metadata: { query: clean },
      });
    }
  };

  const goToShopSearch = (q: string) => {
    const clean = q.trim();
    logSearchQuery(clean);
    setIsSearchOpen(false);
    router.push(clean ? `/shop?q=${encodeURIComponent(clean)}` : "/shop");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    goToShopSearch(searchTerm);
  };

  const liveSearchMatches = searchTerm.trim()
    ? filterAndSortProducts({
        products,
        filters: {
          query: searchTerm,
          category: "all",
          priceRange: "all",
          sortBy: "smart",
          inStockOnly: false,
        },
        activities,
        wishlist,
        cart,
        orders,
      }).slice(0, 5)
    : [];

  // Build dynamic Homepage Section & Category suggestions (keeps exact category/section slugs)
  const searchableSections = React.useMemo(() => {
    const items: Array<{ key: string; label: string; slug: string; href: string }> = [];
    const seenKeys = new Set<string>();

    for (const sec of sections) {
      if (sec.isVisible === false) continue;
      const slug = sec.filterCategorySlug || sec.key;
      const dedupeKey = slug.toLowerCase();
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);
      items.push({
        key: sec.key,
        label: sec.title,
        slug,
        href: `/#${sec.key}`,
      });
    }

    for (const cat of categories) {
      if (cat.isActive === false) continue;
      const dedupeKey = cat.slug.toLowerCase();
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);
      items.push({
        key: cat.slug,
        label: cat.name,
        slug: cat.slug,
        href: `/#cat-${cat.slug}`,
      });
    }

    return items;
  }, [sections, categories]);

  const matchingSectionSuggestions = React.useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return searchableSections
      .filter(
        (s) =>
          s.label.toLowerCase().includes(q) ||
          s.slug.toLowerCase().includes(q) ||
          s.slug.replace(/-/g, " ").toLowerCase().includes(q),
      )
      .slice(0, 4);
  }, [searchableSections, searchTerm]);

  const visibleNavItems = navbarItems.filter((n) => n.isVisible !== false);

  return (
    <header
      ref={searchPanelRef}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md text-[#141917] border-b border-gray-200/80 w-full max-w-full shadow-[0_2px_10px_rgba(2,63,47,0.04)]"
    >
      {siteConfig.isFreeDeliveryAll && (
        <div
          className="text-white text-[11px] font-bold text-center py-1 px-3"
          style={{ backgroundColor: siteConfig.primaryColor || "#023F2F" }}
        >
          🎉 স্পেশাল অফার: সারাদেশে সকল প্রোডাক্টে একদম ফ্রি হোম ডেলিভারি চলছে!
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center lg:shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden w-9 h-9 flex items-center justify-center text-[#023F2F] hover:bg-[#eff6f3] rounded-lg transition-colors cursor-pointer"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link
            href="/"
            onClick={() => {
              resetSearchFilters();
              if (onSearch) onSearch("");
            }}
            className="hidden lg:inline-flex"
          >
            <BrandLogo variant="dark" size="md" />
          </Link>
        </div>

        <div className="lg:hidden flex-1 flex items-center justify-center">
          <Link
            href="/"
            onClick={() => {
              resetSearchFilters();
              if (onSearch) onSearch("");
            }}
          >
            <BrandLogo variant="dark" size="sm" />
          </Link>
        </div>

        {/* Center on Desktop: Dynamic DB Navbar with Compact Hover Sub-Menus */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {isBootstrapping && visibleNavItems.length === 0 ? (
            <div className="flex items-center gap-2">
              {[72, 92, 88, 108, 84].map((w, i) => (
                <div
                  key={i}
                  className="h-7 rounded-lg bg-gray-100 animate-pulse"
                  style={{ width: `${w}px` }}
                />
              ))}
            </div>
          ) : (
            visibleNavItems.map((item) => {
              const subItems = (item.children || []).filter(
                (c) => c.isVisible !== false,
              );
              const hasSub = subItems.length > 0;
              const isHovered = hoveredNav === item.id;
              const isActive =
                activeCategory === item.id ||
                activeCategory === item.label.toLowerCase();

              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => setHoveredNav(item.id)}
                  onMouseLeave={() => setHoveredNav(null)}
                >
                  <Link
                    href={item.href}
                    onClick={() => {
                      if (onSelectCategory) onSelectCategory(item.id);
                      if (item.href === "/" && onSearch) onSearch("");
                    }}
                    className={`h-9 px-3 flex items-center gap-1 text-[13px] rounded-lg transition-colors whitespace-nowrap ${
                      isActive || item.isHighlighted
                        ? "font-bold bg-[#eff6f3]"
                        : "text-gray-700 font-medium hover:text-[#023F2F] hover:bg-[#f4f7f5]"
                    }`}
                    style={
                      isActive || item.isHighlighted
                        ? { color: siteConfig.primaryColor || "#023F2F" }
                        : undefined
                    }
                  >
                    <span>{item.label}</span>
                    {hasSub && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-150 ${
                          isHovered ? "rotate-180 text-[#023F2F]" : ""
                        }`}
                      />
                    )}
                  </Link>

                  {hasSub && (
                    <div
                      className={`absolute left-0 top-full pt-1.5 z-50 transition-all duration-150 ${
                        isHovered
                          ? "opacity-100 visible translate-y-0 pointer-events-auto"
                          : "opacity-0 invisible -translate-y-1 pointer-events-none"
                      }`}
                    >
                      <div className="absolute -top-2 left-0 right-0 h-3 bg-transparent" />
                      <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 px-1.5 w-56">
                        <ul className="space-y-0.5">
                          {subItems.map((sub) => (
                            <li key={sub.id}>
                              <Link
                                href={sub.href}
                                onClick={() => setHoveredNav(null)}
                                className="block px-3 py-2 text-xs font-medium text-gray-700 hover:text-[#023F2F] hover:bg-[#eff6f3] rounded-lg transition-colors"
                              >
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </nav>

        {/* Right: Uniform Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className="w-9 h-9 flex items-center justify-center text-[#141917] hover:text-[#023F2F] hover:bg-[#eff6f3] rounded-lg transition-colors cursor-pointer"
            aria-label="Search Products"
          >
            {isSearchOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Search className="w-5 h-5 stroke-[1.8]" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setIsWishlistOpen(true);
            }}
            className="hidden sm:flex relative w-9 h-9 items-center justify-center text-[#141917] hover:text-[#023F2F] hover:bg-[#eff6f3] rounded-lg transition-colors cursor-pointer"
            aria-label="Open Wishlist"
          >
            <Heart className="w-5 h-5 stroke-[1.8]" />
            {wishlist.length > 0 && (
              <span
                className="absolute top-1 right-1 text-white text-[9px] font-bold min-w-4 h-4 px-1 rounded-md flex items-center justify-center shadow-2xs"
                style={{ backgroundColor: siteConfig.accentColor || "#CD9D3B" }}
              >
                {wishlist.length}
              </span>
            )}
          </button>

          {isAuthenticated && user ? (
            <div className="hidden lg:block relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="h-9 px-2 flex items-center gap-1.5 rounded-lg hover:bg-[#eff6f3] text-[#141917] transition-colors cursor-pointer"
                aria-label="Account Menu"
              >
                <div
                  className="w-6 h-6 rounded-lg text-white flex items-center justify-center text-xs font-bold"
                  style={{
                    backgroundColor: siteConfig.primaryColor || "#023F2F",
                  }}
                >
                  {(user.name || "U").charAt(0).toUpperCase()}
                </div>
                <span className="hidden xl:inline text-xs font-semibold max-w-[76px] truncate">
                  {(user.name || "User").split(" ")[0]}
                </span>
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-2xl border border-gray-100 py-1.5 text-gray-800 z-50">
                  <div className="px-3.5 py-2 border-b border-gray-100">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {user.name}
                      </p>
                      {user.role === "admin" && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#CD9D3B]/15 text-[#9a7222]">
                          Admin
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 truncate">
                      {user.email || user.phone}
                    </p>
                  </div>

                  <div className="py-1">
                    {user.role === "admin" ? (
                      <Link
                        href="/admin"
                        prefetch={true}
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold text-[#023F2F] bg-[#eff6f3]/70 hover:bg-[#eff6f3] transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#CD9D3B]" />
                        <span>Admin Dashboard</span>
                      </Link>
                    ) : (
                      <>
                        <Link
                          href="/account"
                          prefetch={true}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3.5 py-2 text-xs text-gray-700 hover:bg-[#eff6f3] hover:text-[#023F2F] transition-colors font-medium"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#023F2F]" />
                          <span>My Dashboard</span>
                        </Link>
                        <Link
                          href="/account"
                          prefetch={true}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3.5 py-2 text-xs text-gray-700 hover:bg-[#eff6f3] hover:text-[#023F2F] transition-colors"
                        >
                          <Package className="w-4 h-4 text-[#CD9D3B]" />
                          <span>My Orders ({orders.length})</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setIsWishlistOpen(true);
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-gray-700 hover:bg-[#eff6f3] hover:text-[#023F2F] transition-colors text-left cursor-pointer"
                        >
                          <Heart className="w-4 h-4 text-[#023F2F]" />
                          <span>Wishlist ({wishlist.length})</span>
                        </button>
                      </>
                    )}
                  </div>

                  <div className="border-t border-gray-100 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        void logout();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors text-left font-medium cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden lg:flex w-9 h-9 items-center justify-center text-[#141917] hover:text-[#023F2F] hover:bg-[#eff6f3] rounded-lg transition-colors"
              aria-label="Sign In"
            >
              <User className="w-5 h-5 stroke-[1.8]" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative w-9 h-9 flex items-center justify-center text-[#141917] hover:text-[#023F2F] hover:bg-[#eff6f3] rounded-lg transition-colors cursor-pointer"
            aria-label="Open Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5 stroke-[1.8]" />
            <span
              className="absolute top-1 right-1 text-white text-[9px] font-bold min-w-4 h-4 px-1 rounded-md flex items-center justify-center shadow-2xs"
              style={{ backgroundColor: siteConfig.primaryColor || "#023F2F" }}
            >
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {isSearchOpen && (
        <div className="border-t border-gray-100 bg-[#f8faf9] px-3 sm:px-6 py-2.5 animate-in slide-in-from-top-1 duration-150">
          <div className="max-w-xl mx-auto relative">
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex items-center"
            >
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5" />
              <input
                type="text"
                autoFocus
                value={searchTerm}
                onChange={(e) => updateQuery(e.target.value)}
                placeholder="প্রোডাক্ট বা ক্যাটাগরি লিখে খুঁজুন..."
                className="w-full h-10 pl-10 pr-28 text-xs sm:text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F] focus:ring-1 focus:ring-[#023F2F]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => updateQuery("")}
                  className="px-2 py-1 text-xs font-semibold text-gray-500 hover:text-gray-800 absolute right-20 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 px-3.5 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                style={{ backgroundColor: siteConfig.primaryColor || "#023F2F" }}
              >
                Search
              </button>
            </form>

            {/* Clean Quick Section Suggestions When Empty */}
            {searchTerm.trim().length === 0 && searchableSections.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 px-0.5 text-[11px]">
                <span className="font-bold text-gray-500 mr-0.5">
                  সেকশন সাজেশন:
                </span>
                {searchableSections.map((sec) => (
                  <Link
                    key={sec.key}
                    href={sec.href}
                    onClick={() => setIsSearchOpen(false)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 hover:border-[#023F2F] hover:text-[#023F2F] font-semibold text-gray-700 transition-colors"
                  >
                    {sec.label}
                  </Link>
                ))}
              </div>
            )}

            {/* Clean Flat Section + Product Matches While Typing */}
            {searchTerm.trim().length > 0 && (
              <div className="mt-1.5 bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden divide-y divide-gray-100 max-h-72 overflow-y-auto">
                {matchingSectionSuggestions.length > 0 && (
                  <div className="px-3.5 py-2 bg-[#f9fbfa] flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mr-1">
                      Sections:
                    </span>
                    {matchingSectionSuggestions.map((sec) => (
                      <Link
                        key={sec.key}
                        href={sec.href}
                        onClick={() => {
                          logSearchQuery(searchTerm);
                          setIsSearchOpen(false);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#023F2F]/20 hover:bg-[#023F2F] hover:text-white text-[11px] font-bold text-[#023F2F] transition-colors"
                      >
                        <span>{sec.label}</span>
                        <span className="opacity-60 font-mono text-[10px]">
                          #{sec.slug}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {liveSearchMatches.length === 0 &&
                matchingSectionSuggestions.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-gray-500 flex items-center justify-between gap-2">
                    <span>
                      &ldquo;{searchTerm.trim()}&rdquo; এর জন্য সরাসরি মিল পাওয়া যায়নি
                    </span>
                    <Link
                      href="/shop"
                      onClick={() => setIsSearchOpen(false)}
                      className="font-bold text-[#023F2F] hover:underline shrink-0"
                    >
                      সব প্রোডাক্ট দেখুন →
                    </Link>
                  </div>
                ) : liveSearchMatches.length > 0 ? (
                  <>
                    {liveSearchMatches.map((item) => (
                      <Link
                        key={item.id}
                        href={`/product/${item.slug || item.id}`}
                        onClick={() => {
                          logSearchQuery(searchTerm);
                          setIsSearchOpen(false);
                        }}
                        className="flex items-center gap-3 px-3.5 py-2 hover:bg-[#f7faf8] transition-colors"
                      >
                        <div className="relative w-9 h-10 rounded-md overflow-hidden bg-gray-100 shrink-0">
                          <SafeImage
                            src={item.image}
                            alt={item.name}
                            fill
                            targetWidth={100}
                            imageQuality={72}
                            sizes="36px"
                            className="object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-gray-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] font-bold text-[#023F2F] truncate">
                            {item.category} • Tk {item.price.toLocaleString()}
                          </p>
                        </div>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={() => goToShopSearch(searchTerm)}
                      className="w-full px-3.5 py-2.5 bg-[#f7faf8] hover:bg-[#eff6f3] text-xs font-bold text-[#023F2F] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>
                        &ldquo;{searchTerm.trim()}&rdquo; এর সব প্রোডাক্ট ও ফিল্টার দেখুন
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#CD9D3B]" />
                    </button>
                  </>
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
