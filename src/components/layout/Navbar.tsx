"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Flame, ChevronDown } from "lucide-react";

interface SubItem {
  label: string;
  href: string;
  badge?: string;
}

interface NavItem {
  id: string;
  label: string;
  href: string;
  badge?: string;
  isHot?: boolean;
  subItems?: SubItem[];
}

interface NavbarProps {
  activeCategory?: string;
  onSelectCategory?: (category: string) => void;
}

export function Navbar({ activeCategory = "all", onSelectCategory }: NavbarProps) {
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);

  const navLinks: NavItem[] = [
    {
      id: "all",
      label: "Home",
      href: "/",
    },
    {
      id: "new-arrivals",
      label: "New Arrival",
      href: "/#new-arrivals",
      badge: "New",
      subItems: [
        { label: "All New Arrivals", href: "/#new-arrivals" },
        { label: "Dubai Cherry Abayas", href: "/#abaya-section", badge: "Hot" },
        { label: "Men's Premium Panjabi", href: "/#party-section" },
        { label: "Executive Formal Shirts", href: "/#new-arrivals" },
        { label: "Eid Festive Collection", href: "/#new-arrivals" },
      ],
    },
    {
      id: "trending",
      label: "Best Selling",
      href: "/#trending-section",
      isHot: true,
      subItems: [
        { label: "Trending Now", href: "/#trending-section" },
        { label: "Best Selling Abayas", href: "/#abaya-section", badge: "Top" },
        { label: "Royal Black Panjabi", href: "/#party-section" },
        { label: "Slim Fit Dress Shirts", href: "/#new-arrivals" },
        { label: "Pique Cotton Polos", href: "/#trending-section" },
      ],
    },
    {
      id: "abaya-section",
      label: "Abaya / Borka",
      href: "/#abaya-section",
      subItems: [
        { label: "Dubai Cherry Abayas", href: "/#abaya-section", badge: "Original" },
        { label: "Front Open Abayas", href: "/#abaya-section" },
        { label: "Butterfly Cut Borka", href: "/#abaya-section" },
        { label: "Kaftan & Kimono Style", href: "/#abaya-section" },
        { label: "Georgette Hijabs & Niqabs", href: "/#abaya-section" },
      ],
    },
    {
      id: "party-section",
      label: "Party Dresses / Panjabi",
      href: "/#party-section",
      subItems: [
        { label: "Silk & Jacquard Panjabi", href: "/#party-section", badge: "Festive" },
        { label: "Hand-Embroidered Kabli Sets", href: "/#party-section" },
        { label: "Designer Party Gowns", href: "/#party-section" },
        { label: "Organza Sarees", href: "/#party-section" },
        { label: "Matching Koti & Waistcoats", href: "/#party-section" },
      ],
    },
    {
      id: "formal",
      label: "Formal Collection",
      href: "/#new-arrivals",
      subItems: [
        { label: "Slim Fit Cotton Shirts", href: "/#new-arrivals" },
        { label: "Wrinkle-Resistant Oxford", href: "/#new-arrivals" },
        { label: "Tailored Formal Trousers", href: "/#new-arrivals" },
        { label: "Leather Belts & Ties", href: "/#new-arrivals" },
      ],
    },
    {
      id: "casual",
      label: "Casual Wear",
      href: "/#trending-section",
      subItems: [
        { label: "Premium Pique Polos", href: "/#trending-section" },
        { label: "Drop Shoulder T-Shirts", href: "/#trending-section" },
        { label: "Comfort Stretch Denim", href: "/#trending-section" },
        { label: "Slim Twill Chinos", href: "/#trending-section" },
      ],
    },
    {
      id: "blog",
      label: "Our Blog",
      href: "/#blog-section",
      subItems: [
        { label: "Modest Fashion Trends 2026", href: "/#blog-section" },
        { label: "Dubai Cherry Fabric Care", href: "/#blog-section" },
        { label: "Panjabi Fitting & Styling Guide", href: "/#blog-section" },
      ],
    },
    {
      id: "flash-sale",
      label: "Flash Deals",
      href: "/#new-arrivals",
      isHot: true,
      badge: "40% Off",
      subItems: [
        { label: "Under ৳1,499 Collection", href: "/#new-arrivals", badge: "Deals" },
        { label: "Flat 30% Off Clearance", href: "/#new-arrivals" },
        { label: "Buy 1 Get 1 Combos", href: "/#new-arrivals" },
      ],
    },
  ];

  return (
    <nav className="relative bg-white border-b border-gray-200 shadow-[0_1px_4px_rgba(0,0,0,0.03)] z-30 w-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <ul className="flex items-center gap-1 sm:gap-1.5 lg:gap-3 py-1.5 overflow-x-auto md:overflow-visible no-scrollbar text-xs sm:text-[13px] font-medium text-gray-700">
          {navLinks.map((link) => {
            const hasSub = !!link.subItems && link.subItems.length > 0;
            const isHovered = hoveredNav === link.id;

            return (
              <li
                key={link.id}
                className="shrink-0 relative"
                onMouseEnter={() => setHoveredNav(link.id)}
                onMouseLeave={() => setHoveredNav(null)}
              >
                <Link
                  href={link.href}
                  onClick={() => {
                    if (onSelectCategory && link.id !== "all" && link.id !== "blog") {
                      onSelectCategory(link.id);
                    }
                  }}
                  className={`flex items-center gap-1.5 py-2 px-2 sm:px-2.5 rounded-lg transition-all duration-150 ${
                    activeCategory === link.id
                      ? "text-[#072e23] font-bold bg-emerald-50"
                      : "hover:text-[#072e23] hover:bg-gray-100/70"
                  }`}
                >
                  {link.isHot && (
                    <Flame className="w-3.5 h-3.5 text-red-500 fill-red-500 animate-pulse" />
                  )}
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="bg-orange-500 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-md uppercase leading-none shadow-2xs">
                      {link.badge}
                    </span>
                  )}
                  {hasSub && (
                    <ChevronDown
                      className={`w-3 h-3 text-gray-400 transition-transform duration-200 ${
                        isHovered ? "rotate-180 text-[#072e23]" : ""
                      }`}
                    />
                  )}
                </Link>

                {/* Compact Dropdown Menu directly beneath the hovered item */}
                {hasSub && (
                  <div
                    className={`hidden md:block absolute left-0 top-full pt-1 z-50 transition-all duration-150 ${
                      isHovered
                        ? "opacity-100 visible translate-y-0 pointer-events-auto"
                        : "opacity-0 invisible -translate-y-1 pointer-events-none"
                    }`}
                  >
                    {/* Hover Bridge */}
                    <div className="absolute -top-1 left-0 right-0 h-2 bg-transparent" />

                    <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 px-1.5 w-52 sm:w-56 animate-in fade-in slide-in-from-top-1 duration-150">
                      <ul className="space-y-0.5">
                        {link.subItems?.map((sub, sIdx) => (
                          <li key={sIdx}>
                            <Link
                              href={sub.href}
                              onClick={() => {
                                setHoveredNav(null);
                                if (onSelectCategory && link.id !== "all" && link.id !== "blog") {
                                  onSelectCategory(link.id);
                                }
                              }}
                              className="flex items-center justify-between text-xs font-medium text-gray-700 hover:text-[#072e23] hover:bg-emerald-50/80 px-3 py-2 rounded-lg transition-colors"
                            >
                              <span>{sub.label}</span>
                              {sub.badge && (
                                <span className="text-[9px] font-bold bg-orange-100 text-orange-700 px-1.5 py-0.2 rounded-md">
                                  {sub.badge}
                                </span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
