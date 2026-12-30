"use client";

import React, { useState } from "react";
import Link from "next/link";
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
  const { totalItems, wishlist, setIsCartOpen, setIsWishlistOpen } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const { navbarItems, siteConfig } = useStore();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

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

      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 lg:hidden grid grid-cols-5 py-2 px-1 shadow-[0_-4px_14px_rgba(2,63,47,0.06)]">
        <Link
          href="/"
          className="flex flex-col items-center justify-center text-[#023F2F] hover:text-[#01291e]"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">Home</span>
        </Link>

        <Link
          href="/shop"
          className="relative flex flex-col items-center justify-center text-gray-600 hover:text-[#023F2F] transition-colors"
        >
          <div className="relative flex items-center">
            <Sparkles className="w-5 h-5" />
            <span className="ml-0.5 px-1 py-0.2 bg-[#023F2F] text-white text-[8px] font-bold rounded leading-none">
              ALL
            </span>
          </div>
          <span className="text-[10px] font-medium mt-0.5">Shop</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center text-gray-600 hover:text-[#023F2F] transition-colors cursor-pointer"
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            <span className="absolute -top-1.5 -right-2 bg-[#023F2F] text-white text-[9px] font-bold min-w-4 h-4 px-1 rounded-md flex items-center justify-center">
              {totalItems}
            </span>
          </div>
          <span className="text-[10px] font-medium mt-0.5">Cart</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setIsWishlistOpen(true);
          }}
          className="relative flex flex-col items-center justify-center text-gray-600 hover:text-[#023F2F] transition-colors cursor-pointer"
        >
          <div className="relative">
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[#CD9D3B] text-white text-[9px] font-bold min-w-4 h-4 px-1 rounded-md flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium mt-0.5">Wishlist</span>
        </button>

        <Link
          href={
            isAuthenticated && user
              ? user.role === "admin"
                ? "/admin"
                : "/account"
              : "/login"
          }
          className="flex flex-col items-center justify-center text-gray-600 hover:text-[#023F2F] transition-colors"
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-0.5">
            {isAuthenticated && user?.role === "admin" ? "Admin" : "Account"}
          </span>
        </Link>
      </div>
    </>
  );
}
