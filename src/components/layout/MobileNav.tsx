"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  X,
  Home,
  Sparkles,
  ShoppingCart,
  User,
  ChevronRight,
  ChevronDown,
  Heart,
  LogOut,
  Phone,
  LayoutDashboard,
  Loader2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCategory?: (category: string) => void;
}

export function MobileNav({
  isOpen,
  onClose,
  onSelectCategory,
}: MobileNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, wishlist, setIsCartOpen, setIsWishlistOpen } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const { navbarItems, siteConfig } = useStore();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [pendingRoute, setPendingRoute] = useState<{
    from: string;
    to: string;
  } | null>(null);
  const startPending = (href: string) => {
    if (pathname === href) return;
    setPendingRoute({ from: pathname, to: href });
    window.setTimeout(() => {
      setPendingRoute((cur) => (cur?.to === href ? null : cur));
    }, 1800);
  };
  const isNavPending = (href: string) =>
    Boolean(
      pendingRoute &&
        pendingRoute.to === href &&
        pendingRoute.from === pathname &&
        pathname !== href,
    );
  const primaryColor = siteConfig.primaryColor || "#023F2F";
  const accentColor = siteConfig.accentColor || "#CD9D3B";
  const accountHref =
    isAuthenticated && user
      ? user.role === "admin"
        ? "/admin"
        : "/account"
      : "/login";

  useEffect(() => {
    router.prefetch("/");
    router.prefetch("/shop");
    router.prefetch(accountHref);
  }, [router, accountHref]);

  const visibleNavItems = navbarItems.filter((n) => n.isVisible !== false);

  const toggleExpand = (id: string) => {
    setExpandedSection((prev) => (prev === id ? null : id));
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
          />

          <div className="fixed inset-y-0 left-0 w-72 max-w-[82vw] bg-white shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-left duration-200 overflow-y-auto">
            <div>
              <div className="px-4 py-3.5 bg-white text-gray-900 flex items-center justify-between border-b border-gray-200">
                <BrandLogo variant="dark" size="sm" />
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 cursor-pointer"
                  aria-label="Close mobile menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 border-b border-gray-100 bg-[#f9fbfa]">
                {isAuthenticated && user ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Link
                        href={user.role === "admin" ? "/admin" : "/account"}
                        onClick={onClose}
                        className="flex items-center gap-2.5"
                      >
                        <div
                          className="w-9 h-9 rounded-lg text-white flex items-center justify-center font-bold text-sm"
                          style={{
                            backgroundColor:
                              siteConfig.primaryColor || "#023F2F",
                          }}
                        >
                          {(user.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800">
                            {user.name}
                          </p>
                          <p className="text-[11px] text-[#023F2F] font-medium flex items-center gap-1">
                            {user.role === "admin" ? (
                              <>
                                <LayoutDashboard className="w-3 h-3 text-[#CD9D3B]" />
                                <span>Admin Dashboard →</span>
                              </>
                            ) : (
                              <span>View Dashboard →</span>
                            )}
                          </p>
                        </div>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          void logout();
                          onClose();
                        }}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                        aria-label="Logout"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    onClick={onClose}
                    className="w-full h-10 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-colors"
                    style={{
                      backgroundColor: siteConfig.primaryColor || "#023F2F",
                    }}
                  >
                    <User className="w-4 h-4 text-[#CD9D3B]" />
                    <span>Sign In / Create Account</span>
                  </Link>
                )}
              </div>

              <div className="divide-y divide-gray-100">
                <Link
                  href="/shop"
                  onClick={onClose}
                  className="flex items-center justify-between px-4 py-3 bg-[#f7faf8] text-sm font-bold text-[#023F2F]"
                >
                  <span>All Products &amp; Filters</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#CD9D3B]/15 text-[#9a721f]">
                    Catalog
                  </span>
                </Link>
                {visibleNavItems.map((item) => {
                  const subItems = (item.children || []).filter(
                    (c) => c.isVisible !== false,
                  );
                  const isExpanded = expandedSection === item.id;
                  return (
                    <div key={item.id}>
                      <div className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                        <Link
                          href={item.href}
                          onClick={() => {
                            if (onSelectCategory) onSelectCategory(item.id);
                            onClose();
                          }}
                          className="text-sm font-semibold text-gray-800 hover:text-[#023F2F] flex-1"
                        >
                          {item.label}
                        </Link>
                        {subItems.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(item.id)}
                            className="p-1 text-gray-400 hover:text-[#023F2F] cursor-pointer"
                            aria-label="Toggle submenu"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                isExpanded ? "rotate-180 text-[#023F2F]" : ""
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {subItems.length > 0 && isExpanded && (
                        <div className="bg-gray-50 px-5 py-1.5 divide-y divide-gray-100 border-t border-gray-100">
                          {subItems.map((sub) => (
                            <Link
                              key={sub.id}
                              href={sub.href}
                              onClick={onClose}
                              className="flex items-center justify-between py-2 text-xs text-gray-600 hover:text-[#023F2F] font-medium"
                            >
                              <span>{sub.label}</span>
                              <ChevronRight className="w-3 h-3 text-gray-400" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 border-t border-gray-200 bg-gray-50 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[#023F2F] font-bold">
                <Phone className="w-4 h-4 text-[#CD9D3B]" />
                <span>Hotline: {siteConfig.hotline}</span>
              </div>
              <p className="text-[11px] text-gray-500">
                সারাদেশে ক্যাশ অন ডেলিভারি ও ৭ দিনের এক্সচেঞ্জ সুবিধা
              </p>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200/90 lg:hidden grid grid-cols-5 items-center py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] px-2 shadow-[0_-6px_24px_rgba(2,63,47,0.09)]"
      >
        <Link
          href="/"
          prefetch={true}
          onClick={() => startPending("/")}
          className={`touch-manipulation flex flex-col items-center justify-center min-h-[48px] gap-1 rounded-xl transition-transform duration-100 active:scale-90 ${
            pathname === "/" || isNavPending("/")
              ? "font-bold"
              : "text-gray-600 hover:text-[#023F2F]"
          }`}
          style={
            pathname === "/" || isNavPending("/")
              ? { color: primaryColor }
              : undefined
          }
        >
          {isNavPending("/") ? (
            <Loader2 className="w-6 h-6 sm:w-7 sm:h-7 animate-spin" />
          ) : (
            <Home
              className="w-6 h-6 sm:w-7 sm:h-7"
              strokeWidth={pathname === "/" ? 2.4 : 1.9}
            />
          )}
          <span className="text-[11px] font-semibold leading-none">Home</span>
        </Link>

        <Link
          href="/shop"
          prefetch={true}
          onClick={() => startPending("/shop")}
          className={`touch-manipulation relative flex flex-col items-center justify-center min-h-[48px] gap-1 rounded-xl transition-transform duration-100 active:scale-90 ${
            pathname === "/shop" || isNavPending("/shop")
              ? "font-bold"
              : "text-gray-600 hover:text-[#023F2F]"
          }`}
          style={
            pathname === "/shop" || isNavPending("/shop")
              ? { color: primaryColor }
              : undefined
          }
        >
          <div className="relative flex items-center justify-center">
            {isNavPending("/shop") ? (
              <Loader2 className="w-6 h-6 sm:w-7 sm:h-7 animate-spin" />
            ) : (
              <Sparkles
                className="w-6 h-6 sm:w-7 sm:h-7"
                strokeWidth={pathname === "/shop" ? 2.4 : 1.9}
              />
            )}
            <span
              className="absolute -top-1.5 -right-3.5 px-1.5 py-0.5 text-white text-[8px] font-extrabold rounded-md leading-none shadow-2xs"
              style={{ backgroundColor: primaryColor }}
            >
              ALL
            </span>
          </div>
          <span className="text-[11px] font-semibold leading-none">Shop</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="touch-manipulation relative flex flex-col items-center justify-center min-h-[48px] gap-1 rounded-xl text-gray-700 hover:text-[#023F2F] transition-transform duration-100 active:scale-90 cursor-pointer"
        >
          <div className="relative">
            <ShoppingCart className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.9} />
            <span
              className="absolute -top-2 -right-2.5 text-white text-[10px] font-extrabold min-w-[19px] h-[19px] px-1 rounded-md flex items-center justify-center shadow-xs"
              style={{ backgroundColor: primaryColor }}
            >
              {totalItems}
            </span>
          </div>
          <span className="text-[11px] font-semibold leading-none">Cart</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setIsWishlistOpen(true);
          }}
          className="touch-manipulation relative flex flex-col items-center justify-center min-h-[48px] gap-1 rounded-xl text-gray-700 hover:text-[#023F2F] transition-transform duration-100 active:scale-90 cursor-pointer"
        >
          <div className="relative">
            <Heart className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.9} />
            {wishlist.length > 0 && (
              <span
                className="absolute -top-2 -right-2.5 text-white text-[10px] font-extrabold min-w-[19px] h-[19px] px-1 rounded-md flex items-center justify-center shadow-xs"
                style={{ backgroundColor: accentColor }}
              >
                {wishlist.length}
              </span>
            )}
          </div>
          <span className="text-[11px] font-semibold leading-none">Wishlist</span>
        </button>

        <Link
          href={accountHref}
          prefetch={true}
          onClick={() => startPending(accountHref)}
          className={`touch-manipulation flex flex-col items-center justify-center min-h-[48px] gap-1 rounded-xl transition-transform duration-100 active:scale-90 ${
            pathname === "/account" ||
            pathname === "/admin" ||
            pathname === "/login" ||
            isNavPending(accountHref)
              ? "font-bold"
              : "text-gray-600 hover:text-[#023F2F]"
          }`}
          style={
            pathname === "/account" ||
            pathname === "/admin" ||
            pathname === "/login" ||
            isNavPending(accountHref)
              ? { color: primaryColor }
              : undefined
          }
        >
          {isNavPending(accountHref) ? (
            <Loader2 className="w-6 h-6 sm:w-7 sm:h-7 animate-spin" />
          ) : (
            <User
              className="w-6 h-6 sm:w-7 sm:h-7"
              strokeWidth={
                pathname === "/account" ||
                pathname === "/admin" ||
                pathname === "/login"
                  ? 2.4
                  : 1.9
              }
            />
          )}
          <span className="text-[11px] font-semibold leading-none">
            {isAuthenticated && user?.role === "admin" ? "Admin" : "Account"}
          </span>
        </Link>
      </nav>
    </>
  );
}
