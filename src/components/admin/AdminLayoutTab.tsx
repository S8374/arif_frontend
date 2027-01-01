"use client";

import React, { useRef, useState } from "react";
import {
  Menu,
  Megaphone,
  Images,
  LayoutTemplate,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Upload,
  Edit3,
  X,
  Image as ImageIcon,
  Type,
  Check,
} from "lucide-react";
import {
  CategoryItem,
  HomeSection,
  MarqueeItem,
  NavbarItem,
  Product,
  SiteConfig,
  SlideItem,
} from "@/types/ecommerce";
import {
  uploadAdminImageBatch,
  uploadAdminImageFile,
} from "./adminTypes";

interface AdminLayoutTabProps {
  siteConfig: SiteConfig;
  navbarItems: NavbarItem[];
  marquees: MarqueeItem[];
  heroSlides: SlideItem[];
  sections: HomeSection[];
  categories: CategoryItem[];
  products: Product[];
  onSaveSiteConfig: (patch: Partial<SiteConfig>) => Promise<boolean | void>;
  onAction: (
    method: "post" | "patch" | "delete",
    url: string,
    body?: Record<string, unknown>,
    successMsg?: string,
  ) => Promise<boolean>;
}

export function AdminLayoutTab({
  siteConfig,
  navbarItems,
  marquees,
  heroSlides,
  sections,
  categories,
  products: _products,
  onSaveSiteConfig,
  onAction,
}: AdminLayoutTabProps) {
  void _products;
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const navFormRef = useRef<HTMLFormElement>(null);
  const marqueeFormRef = useRef<HTMLFormElement>(null);
  const sectionFormRef = useRef<HTMLFormElement>(null);
  const heroFormRef = useRef<HTMLFormElement>(null);

  // Navbar form (Targeted links only — no manual URL typing)
  const [editingNavId, setEditingNavId] = useState<string | null>(null);
  const [navLabel, setNavLabel] = useState("");
  const [navHref, setNavHref] = useState(
    sections[0] ? `/#${sections[0].key}` : "/#new-arrivals",
  );
  const [navParentId, setNavParentId] = useState<string>("");
  const [navOrder, setNavOrder] = useState(10);

  // Marquee form
  const [editingMarqueeId, setEditingMarqueeId] = useState<string | null>(null);
  const [marqueeText, setMarqueeText] = useState("");
  const [marqueeOrder, setMarqueeOrder] = useState(10);

  // Section form
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [secTitle, setSecTitle] = useState("");
  const [secSubtitle, setSecSubtitle] = useState("");
  const [secFilterType, setSecFilterType] =
    useState<HomeSection["filterType"]>("category");
  const [secCategorySlug, setSecCategorySlug] = useState("");
  const [secLimit, setSecLimit] = useState(8);
  const [secOrder, setSecOrder] = useState(10);

  // Hero slide form (supports both "split_text" and "image_only" modes + Edit existing, targeted links only)
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [slideLayoutMode, setSlideLayoutMode] = useState<
    "split_text" | "image_only"
  >("split_text");
  const [slideTitle, setSlideTitle] = useState("");
  const [slideBadge, setSlideBadge] = useState("ফ্ল্যাট");
  const [slideDiscount, setSlideDiscount] = useState("৩০০");
  const [slideSubtitle, setSlideSubtitle] = useState("টাকা ছাড়");
  const [slideDurationBadge, setSlideDurationBadge] =
    useState("মাত্র ২৪ ঘণ্টার জন্য!");
  const [slideDesc, setSlideDesc] = useState("");
  const [slideBtnText, setSlideBtnText] = useState(
    sections[0] ? `Shop ${sections[0].title}` : "Shop Collection",
  );
  const [slideBtnLink, setSlideBtnLink] = useState(
    sections[0] ? `/#${sections[0].key}` : "/#new-arrivals",
  );
  const [slideImgUrl, setSlideImgUrl] = useState("");
  const [slideExtraImages, setSlideExtraImages] = useState("");
  const [slideOrder, setSlideOrder] = useState(5);

  const topNavPageOptions = [
    { href: "/shop", label: "All Products (Shop Page)", autoBtn: "Shop All Products" },
    { href: "/", label: "Home Page", autoBtn: "Visit Home" },
  ];
  const heroPageOptions = [
    { href: "/shop", label: "All Products (Shop Page)", autoBtn: "Shop All Products" },
  ];

  // Auto-ensure every active category has its Homepage Section suggestion
  const visibleSections = sections.filter((s) => s.isVisible !== false);
  const sectionSlugs = new Set(
    sections
      .filter((s) => s.filterType === "category" && s.filterCategorySlug)
      .map((s) => s.filterCategorySlug!),
  );
  const mergedSectionOptions = [
    ...visibleSections.map((s) => ({
      href: `/#${s.key}`,
      label: s.title,
      autoBtn: `Shop ${s.title}`,
    })),
    ...categories
      .filter((c) => c.isActive !== false && !sectionSlugs.has(c.slug))
      .map((c) => ({
        href: `/#${c.slug}`,
        label: c.name,
        autoBtn: `Shop ${c.name}`,
      })),
  ];

  // Category links filter the Shop page dynamically (?category=slug)
  const categoryFilterOptions = categories
    .filter((c) => c.isActive !== false)
    .map((c) => ({
      href: `/shop?category=${c.slug}`,
      label: c.name,
      autoBtn: `Shop ${c.name}`,
    }));

  const subNavDestinationOptions = [
    ...categoryFilterOptions,
    ...mergedSectionOptions,
  ];
  const topNavDestinationOptions = [
    ...mergedSectionOptions,
    ...topNavPageOptions,
    ...categoryFilterOptions,
  ];
  const heroDestinationOptions = [
    ...mergedSectionOptions,
    ...heroPageOptions,
    ...categoryFilterOptions,
  ];

  const activeNavOptions = navParentId
    ? subNavDestinationOptions
    : topNavDestinationOptions;

  const handleSelectHeroDestination = (val: string) => {
    setSlideBtnLink(val);
    const matched = heroDestinationOptions.find((opt) => opt.href === val);
    if (matched) {
      setSlideBtnText(matched.autoBtn);
    }
  };

  const resetNavForm = () => {
    setEditingNavId(null);
    setNavLabel("");
    const defOpt = mergedSectionOptions[0] || topNavPageOptions[0];
    setNavHref(defOpt?.href || "/shop");
    setNavParentId("");
    setNavOrder(10);
  };

  const openEditNav = (
    item: NavbarItem,
    forcedParentId?: string | null,
  ) => {
    setEditingNavId(item.id);
    setNavLabel(item.label || "");
    const nextParentId = forcedParentId ?? item.parentId ?? "";
    setNavParentId(nextParentId);
    const fallbackOpt = nextParentId
      ? subNavDestinationOptions[0]
      : topNavDestinationOptions[0];
    setNavHref(item.href || fallbackOpt?.href || "/shop");
    setNavOrder(item.sortOrder ?? 0);
    navFormRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const resetMarqueeForm = () => {
    setEditingMarqueeId(null);
    setMarqueeText("");
    setMarqueeOrder(10);
  };

  const openEditMarquee = (m: MarqueeItem) => {
    setEditingMarqueeId(m.id);
    setMarqueeText(m.text || "");
    setMarqueeOrder(m.sortOrder ?? 0);
    marqueeFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  const resetSectionForm = () => {
    setEditingSectionId(null);
    setSecTitle("");
    setSecSubtitle("");
    setSecFilterType("category");
    setSecCategorySlug("");
    setSecLimit(8);
    setSecOrder(10);
  };

  const openEditSection = (sec: HomeSection) => {
    setEditingSectionId(sec.id);
    setSecTitle(sec.title || "");
    setSecSubtitle(sec.subtitle || "");
    setSecFilterType(sec.filterType || "category");
    setSecCategorySlug(sec.filterCategorySlug || "");
    setSecLimit(sec.initialLimit ?? 8);
    setSecOrder(sec.sortOrder ?? 0);
    sectionFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  const resetHeroForm = () => {
    setEditingSlideId(null);
    setSlideLayoutMode("split_text");
    setSlideTitle("");
    setSlideBadge("ফ্ল্যাট");
    setSlideDiscount("৩০০");
    setSlideSubtitle("টাকা ছাড়");
    setSlideDurationBadge("মাত্র ২৪ ঘণ্টার জন্য!");
    setSlideDesc("");
    const defOpt = mergedSectionOptions[0] || heroPageOptions[0];
    setSlideBtnLink(defOpt?.href || "/shop");
    setSlideBtnText(defOpt?.autoBtn || "Shop Collection");
    setSlideImgUrl("");
    setSlideExtraImages("");
    setSlideOrder(5);
  };

  const openEditHeroSlide = (s: SlideItem) => {
    setEditingSlideId(s.id);
    setSlideLayoutMode(
      s.layoutMode === "image_only" ? "image_only" : "split_text",
    );
    setSlideTitle(s.title || "");
    setSlideBadge(s.badge || "");
    setSlideDiscount(s.discountHighlight || "");
    setSlideSubtitle(s.subtitle || "");
    setSlideDurationBadge(s.durationBadge || "");
    setSlideDesc(s.description || "");
    const link = s.buttonLink || "/shop";
    const matched = heroDestinationOptions.find((opt) => opt.href === link);
    setSlideBtnLink(link);
    setSlideBtnText(s.buttonText || matched?.autoBtn || "Shop Collection");
    setSlideImgUrl(s.imageUrl || s.image || "");
    const extras = (s.showcaseImages || []).slice(1).join(", ");
    setSlideExtraImages(extras);
    setSlideOrder(s.sortOrder ?? 0);
    heroFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  const runBusy = async (key: string, fn: () => Promise<void>) => {
    setBusyKey(key);
    try {
      await fn();
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveNav = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!navLabel.trim() || !navHref.trim()) return;
    await runBusy("save-nav", async () => {
      const payload = {
        label: navLabel.trim(),
        href: navHref.trim(),
        parentId: navParentId || null,
        sortOrder: Number(navOrder) || 0,
      };
      const ok = editingNavId
        ? await onAction(
            "patch",
            `/admin/v1/navbar/${editingNavId}`,
            payload,
            "নেভবার মেনু আপডেট হয়েছে",
          )
        : await onAction(
            "post",
            "/admin/v1/navbar",
            { ...payload, isVisible: true },
            "নেভবার মেনু যুক্ত হয়েছে",
          );
      if (ok) {
        resetNavForm();
      }
    });
  };

  const handleSaveMarquee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!marqueeText.trim()) return;
    await runBusy("save-marquee", async () => {
      const payload = {
        text: marqueeText.trim(),
        sortOrder: Number(marqueeOrder) || 0,
      };
      const ok = editingMarqueeId
        ? await onAction(
            "patch",
            `/admin/v1/marquees/${editingMarqueeId}`,
            payload,
            "মার্কি ঘোষণা আপডেট হয়েছে",
          )
        : await onAction(
            "post",
            "/admin/v1/marquees",
            { ...payload, isActive: true },
            "নতুন মার্কি ঘোষণা যুক্ত হয়েছে",
          );
      if (ok) resetMarqueeForm();
    });
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secTitle.trim()) return;
    await runBusy("save-sec", async () => {
      const payload = {
        title: secTitle.trim(),
        subtitle: secSubtitle.trim() || null,
        filterType: secFilterType,
        filterCategorySlug:
          secFilterType === "category"
            ? secCategorySlug || categories[0]?.slug || null
            : null,
        initialLimit: Number(secLimit) || 8,
        sortOrder: Number(secOrder) || 0,
      };
      const ok = editingSectionId
        ? await onAction(
            "patch",
            `/admin/v1/sections/${editingSectionId}`,
            payload,
            "হোমপেজ সেকশন আপডেট হয়েছে",
          )
        : await onAction(
            "post",
            "/admin/v1/sections",
            { ...payload, isVisible: true },
            "নতুন হোমপেজ সেকশন তৈরি হয়েছে",
          );
      if (ok) {
        resetSectionForm();
      }
    });
  };

  const handleAddHeroSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideImgUrl.trim()) return;
    if (slideLayoutMode === "split_text" && !slideTitle.trim()) return;

    await runBusy("add-slide", async () => {
      const extraImgs = slideExtraImages
        .split(",")
        .map((u) => u.trim())
        .filter(Boolean);
      const showcaseImages =
        slideLayoutMode === "image_only"
          ? [slideImgUrl.trim()]
          : [slideImgUrl.trim(), ...extraImgs];

      const payload = {
        layoutMode: slideLayoutMode,
        title: slideTitle.trim(),
        badge: slideLayoutMode === "image_only" ? null : slideBadge.trim() || null,
        discountHighlight:
          slideLayoutMode === "image_only"
            ? null
            : slideDiscount.trim() || null,
        subtitle: slideLayoutMode === "image_only" ? "" : slideSubtitle.trim(),
        durationBadge:
          slideLayoutMode === "image_only"
            ? null
            : slideDurationBadge.trim() || null,
        description: slideLayoutMode === "image_only" ? "" : slideDesc.trim(),
        buttonText: slideBtnText.trim() || "Shop Collection",
        buttonLink: slideBtnLink.trim() || "/#new-arrivals",
        imageUrl: slideImgUrl.trim(),
        showcaseImages,
        sortOrder: Number(slideOrder) || 0,
        isActive: true,
      };

      const ok = editingSlideId
        ? await onAction(
            "patch",
            `/admin/v1/hero-slides/${editingSlideId}`,
            payload,
            "হিরো ব্যানার স্লাইড আপডেট হয়েছে",
          )
        : await onAction(
            "post",
            "/admin/v1/hero-slides",
            payload,
            "নতুন হিরো ব্যানার স্লাইড যুক্ত হয়েছে",
          );
      if (ok) {
        resetHeroForm();
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. NAVBAR & SUB-NAVBAR EDITOR */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
          <Menu className="w-5 h-5 text-[#023F2F]" />
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Navbar &amp; Sub-Navbar Menu Control
            </h3>
            <p className="text-xs text-gray-500">
              নতুন মেইন নেভবার অথবা যেকোনো নেভবারের ভেতরে নতুন সাব-নেভবার ড্রপডাউন লিংক যোগ বা এডিট করুন
            </p>
          </div>
        </div>

        <form
          ref={navFormRef}
          onSubmit={handleSaveNav}
          className="p-4 rounded-xl bg-[#f9fbfa] border-2 border-[#023F2F]/15 space-y-3 text-xs"
        >
          {editingNavId && (
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-200/70">
              <span className="font-bold text-[#023F2F]">
                Editing Menu Item: {navLabel}
              </span>
              <button
                type="button"
                onClick={resetNavForm}
                className="text-xs text-gray-500 hover:text-gray-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel Edit</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Menu Type (Parent)
              </label>
              <select
                value={navParentId}
                onChange={(e) => {
                  const nextParent = e.target.value;
                  setNavParentId(nextParent);
                  const nextPool = nextParent
                    ? subNavDestinationOptions
                    : topNavDestinationOptions;
                  if (nextPool.length > 0 && !nextPool.some((o) => o.href === navHref)) {
                    const firstOpt = nextPool[0];
                    setNavHref(firstOpt.href);
                    if (
                      !navLabel.trim() ||
                      topNavDestinationOptions.some((o) => o.label === navLabel.trim()) ||
                      subNavDestinationOptions.some((o) => o.label === navLabel.trim())
                    ) {
                      setNavLabel(firstOpt.label);
                    }
                  }
                }}
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              >
                <option value="">Top-Level Navbar Item</option>
                {navbarItems
                  .filter(
                    (nav) =>
                      nav.id !== editingNavId &&
                      nav.href !== "/" &&
                      nav.label.trim().toLowerCase() !== "home",
                  )
                  .map((nav) => (
                    <option key={nav.id} value={nav.id}>
                      Sub-Nav inside: {nav.label}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Label *
              </label>
              <input
                type="text"
                required
                value={navLabel}
                onChange={(e) => setNavLabel(e.target.value)}
                placeholder="e.g. Eid Collection"
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">
                {navParentId
                  ? "Category / Section Filter (Sub-Nav Only) *"
                  : "Link Destination (Select from Dropdown) *"}
              </label>
              <select
                value={navHref}
                onChange={(e) => {
                  const href = e.target.value;
                  setNavHref(href);
                  const matched = activeNavOptions.find(
                    (o) => o.href === href,
                  );
                  if (
                    matched &&
                    (!navLabel.trim() ||
                      topNavDestinationOptions.some((o) => o.label === navLabel.trim()) ||
                      subNavDestinationOptions.some((o) => o.label === navLabel.trim()))
                  ) {
                    setNavLabel(matched.label);
                  }
                }}
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg font-semibold text-[#023F2F]"
              >
                {navHref && !activeNavOptions.some((o) => o.href === navHref) && (
                  <option value={navHref}>Current Destination</option>
                )}
                {categoryFilterOptions.length > 0 && (
                  <optgroup label="Product Categories (Filter Shop Products)">
                    {categoryFilterOptions.map((opt) => (
                      <option key={`cat-${opt.href}`} value={opt.href}>
                        Category Filter: {opt.label}
                      </option>
                    ))}
                  </optgroup>
                )}
                {mergedSectionOptions.length > 0 && (
                  <optgroup label="Homepage Sections">
                    {mergedSectionOptions.map((opt) => (
                      <option key={`sec-${opt.href}`} value={opt.href}>
                        Section: {opt.label}
                      </option>
                    ))}
                  </optgroup>
                )}
                {!navParentId && (
                  <optgroup label="Shop &amp; Home Pages">
                    {topNavPageOptions.map((opt) => (
                      <option key={`page-${opt.href}`} value={opt.href}>
                        Page: {opt.label}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Sort Order
              </label>
              <input
                type="number"
                value={navOrder}
                onChange={(e) => setNavOrder(Number(e.target.value) || 0)}
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={busyKey === "save-nav"}
              className="h-9 px-4 bg-[#023F2F] hover:bg-[#01291e] text-white font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 lg:col-span-5 sm:justify-self-start"
            >
              {busyKey === "save-nav" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : editingNavId ? (
                <Check className="w-3.5 h-3.5 text-[#CD9D3B]" />
              ) : (
                <Plus className="w-3.5 h-3.5 text-[#CD9D3B]" />
              )}
              <span>{editingNavId ? "Update Menu" : "Add Menu"}</span>
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {navbarItems.map((nav) => (
            <div
              key={nav.id}
              className={`border rounded-xl p-3.5 space-y-2.5 bg-white transition-colors ${
                editingNavId === nav.id
                  ? "border-[#023F2F] ring-1 ring-[#023F2F]/20"
                  : "border-gray-200"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-xs">
                  <span className="px-2 py-0.5 rounded bg-[#eff6f3] text-[#023F2F] font-bold">
                    #{nav.sortOrder}
                  </span>
                  <span className="font-bold text-gray-900 text-sm">
                    {nav.label}
                  </span>
                  <span className="text-gray-400 font-mono text-[11px]">
                    {nav.href}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => openEditNav(nav, "")}
                    className="h-8 px-2.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void onAction(
                        "patch",
                        `/admin/v1/navbar/${nav.id}`,
                        { isVisible: !nav.isVisible },
                        "নেভবার ভিজিবিলিটি আপডেট হয়েছে",
                      )
                    }
                    className={`h-8 px-2.5 rounded-lg border font-semibold flex items-center gap-1 cursor-pointer ${
                      nav.isVisible
                        ? "border-emerald-200 bg-emerald-50 text-[#023F2F]"
                        : "border-gray-200 bg-gray-100 text-gray-500"
                    }`}
                  >
                    {nav.isVisible ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                    <span>{nav.isVisible ? "Visible" : "Hidden"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void onAction(
                        "delete",
                        `/admin/v1/navbar/${nav.id}`,
                        undefined,
                        "নেভবার মুছে ফেলা হয়েছে",
                      )
                    }
                    className="h-8 w-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    aria-label="Delete nav"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {nav.children && nav.children.length > 0 && (
                <div className="pl-5 border-l-2 border-[#CD9D3B]/40 space-y-1.5">
                  {nav.children.map((sub) => (
                    <div
                      key={sub.id}
                      className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs border ${
                        editingNavId === sub.id
                          ? "bg-[#eff6f3] border-[#023F2F]"
                          : "bg-gray-50 border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800">
                          ↳ {sub.label}
                        </span>
                        <span className="text-[11px] text-gray-400 font-mono">
                          {sub.href}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditNav(sub, nav.id)}
                          className="text-[11px] font-semibold px-2 py-1 rounded bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void onAction(
                              "patch",
                              `/admin/v1/navbar/${sub.id}`,
                              { isVisible: !sub.isVisible },
                            )
                          }
                          className="text-[11px] font-semibold px-2 py-1 rounded bg-white border border-gray-200 cursor-pointer"
                        >
                          {sub.isVisible ? "Active" : "Hidden"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void onAction(
                              "delete",
                              `/admin/v1/navbar/${sub.id}`,
                              undefined,
                              "সাব-মেনু মুছে ফেলা হয়েছে",
                            )
                          }
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 2. ANNOUNCEMENT MARQUEE CONTROL */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <Megaphone className="w-5 h-5 text-[#023F2F]" />
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Announcement Marquee Control
              </h3>
              <p className="text-xs text-gray-500">
                হিরো সেকশনের নিচের স্ক্রলিং অফার বার যোগ বা পরিবর্তন করুন
              </p>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-[#023F2F] cursor-pointer">
            <input
              type="checkbox"
              checked={siteConfig.showMarquee}
              onChange={(e) =>
                void onSaveSiteConfig({ showMarquee: e.target.checked })
              }
              className="w-4 h-4 accent-[#023F2F]"
            />
            <span>Show Marquee on Storefront</span>
          </label>
        </div>

        <form
          ref={marqueeFormRef}
          onSubmit={handleSaveMarquee}
          className="space-y-2 text-xs"
        >
          {editingMarqueeId && (
            <div className="flex items-center justify-between text-[#023F2F] font-bold">
              <span>Editing Selected Marquee</span>
              <button
                type="button"
                onClick={resetMarqueeForm}
                className="text-xs text-gray-500 hover:text-gray-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel Edit</span>
              </button>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              required
              value={marqueeText}
              onChange={(e) => setMarqueeText(e.target.value)}
              placeholder="নতুন অফার বা ঘোষণা লিখুন..."
              className="flex-1 min-w-[220px] h-10 px-3 border border-gray-300 rounded-lg"
            />
            <input
              type="number"
              value={marqueeOrder}
              onChange={(e) => setMarqueeOrder(Number(e.target.value) || 0)}
              className="w-20 h-10 px-2.5 border border-gray-300 rounded-lg"
              title="Sort Order"
            />
            <button
              type="submit"
              disabled={busyKey === "save-marquee"}
              className="h-10 px-4 bg-[#023F2F] text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {busyKey === "save-marquee" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : editingMarqueeId ? (
                <Check className="w-3.5 h-3.5 text-[#CD9D3B]" />
              ) : (
                <Plus className="w-3.5 h-3.5 text-[#CD9D3B]" />
              )}
              <span>{editingMarqueeId ? "Update Marquee" : "Add Marquee"}</span>
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {marquees.map((m) => (
            <div
              key={m.id}
              className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-xs ${
                editingMarqueeId === m.id
                  ? "border-[#023F2F] bg-[#f9fbfa]"
                  : "border-gray-200"
              }`}
            >
              <span className="font-medium text-gray-800 flex-1">{m.text}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditMarquee(m)}
                  className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold cursor-pointer inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void onAction("patch", `/admin/v1/marquees/${m.id}`, {
                      isActive: !m.isActive,
                    })
                  }
                  className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                    m.isActive
                      ? "bg-[#eff6f3] text-[#023F2F]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {m.isActive ? "Active" : "Paused"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void onAction(
                      "delete",
                      `/admin/v1/marquees/${m.id}`,
                      undefined,
                      "মার্কি মুছে ফেলা হয়েছে",
                    )
                  }
                  className="text-red-500 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. HOMEPAGE PRODUCT SECTIONS CONTROL */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
          <LayoutTemplate className="w-5 h-5 text-[#023F2F]" />
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Homepage Product Sections Control
            </h3>
            <p className="text-xs text-gray-500">
              হোমপেজের সেকশনগুলো এডিট, নতুন সেকশন যোগ অথবা হাইড করুন
            </p>
          </div>
        </div>

        <form
          ref={sectionFormRef}
          onSubmit={handleSaveSection}
          className="p-4 rounded-xl bg-[#f9fbfa] border-2 border-[#023F2F]/15 space-y-3 text-xs"
        >
          {editingSectionId && (
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-200/70">
              <span className="font-bold text-[#023F2F]">
                Editing Section: {secTitle}
              </span>
              <button
                type="button"
                onClick={resetSectionForm}
                className="text-xs text-gray-500 hover:text-gray-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel Edit</span>
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div className="lg:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">
                Section Title *
              </label>
              <input
                type="text"
                required
                value={secTitle}
                onChange={(e) => setSecTitle(e.target.value)}
                placeholder="e.g. Festive Abaya Edit"
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Source Filter
              </label>
              <select
                value={secFilterType}
                onChange={(e) =>
                  setSecFilterType(e.target.value as HomeSection["filterType"])
                }
                className="w-full h-9 px-2 bg-white border border-gray-300 rounded-lg"
              >
                <option value="category">By Category</option>
                <option value="isNew">New Arrivals</option>
                <option value="isTopSelling">Top Selling</option>
                <option value="isFeatured">Featured</option>
                <option value="all">All Products</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Category
              </label>
              <select
                disabled={secFilterType !== "category"}
                value={secCategorySlug}
                onChange={(e) => setSecCategorySlug(e.target.value)}
                className="w-full h-9 px-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Limit / Order
              </label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  value={secLimit}
                  onChange={(e) => setSecLimit(Number(e.target.value) || 8)}
                  className="w-1/2 h-9 px-2 bg-white border border-gray-300 rounded-lg"
                  title="Product limit"
                />
                <input
                  type="number"
                  value={secOrder}
                  onChange={(e) => setSecOrder(Number(e.target.value) || 0)}
                  className="w-1/2 h-9 px-2 bg-white border border-gray-300 rounded-lg"
                  title="Sort order"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busyKey === "save-sec"}
              className="h-9 px-3 bg-[#023F2F] text-white font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
            >
              {busyKey === "save-sec" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : editingSectionId ? (
                <Check className="w-3.5 h-3.5 text-[#CD9D3B]" />
              ) : (
                <Plus className="w-3.5 h-3.5 text-[#CD9D3B]" />
              )}
              <span>{editingSectionId ? "Update Section" : "Add Section"}</span>
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {sections.map((sec) => (
            <div
              key={sec.id}
              className={`flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border text-xs ${
                editingSectionId === sec.id
                  ? "border-[#023F2F] bg-[#f9fbfa]"
                  : "border-gray-200"
              }`}
            >
              <div>
                <p className="font-bold text-gray-900 text-sm">
                  #{sec.sortOrder} {sec.title}
                </p>
                <p className="text-[11px] text-gray-500">
                  Filter: <strong>{sec.filterType}</strong>{" "}
                  {sec.filterCategorySlug ? `(${sec.filterCategorySlug})` : ""} •{" "}
                  Limit: {sec.initialLimit}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditSection(sec)}
                  className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold cursor-pointer inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void onAction(
                      "patch",
                      `/admin/v1/sections/${sec.id}`,
                      { isVisible: !sec.isVisible },
                      "সেকশন স্ট্যাটাস আপডেট হয়েছে",
                    )
                  }
                  className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                    sec.isVisible
                      ? "bg-[#eff6f3] text-[#023F2F]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {sec.isVisible ? "Visible" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void onAction(
                      "delete",
                      `/admin/v1/sections/${sec.id}`,
                      undefined,
                      "সেকশন মুছে ফেলা হয়েছে",
                    )
                  }
                  className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. HERO BANNER SLIDES CONTROL */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <Images className="w-5 h-5 text-[#023F2F]" />
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Hero Slider Banners ({heroSlides.length})
              </h3>
              <p className="text-xs text-gray-500">
                টেক্সট ও বাটনসহ (সেকশন/ক্যাটাগরি অটো লিংক) অথবা শুধুই ফুল ইমেজ ব্যানার যোগ বা এডিট করুন
              </p>
            </div>
          </div>

          {/* Slide Mode Switcher */}
          <div className="flex items-center gap-1.5 bg-[#f4f7f5] p-1 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setSlideLayoutMode("split_text")}
              className={`h-8 px-3 rounded-lg font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                slideLayoutMode === "split_text"
                  ? "bg-white text-[#023F2F] shadow-2xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>Image + Offer Text &amp; Button</span>
            </button>
            <button
              type="button"
              onClick={() => setSlideLayoutMode("image_only")}
              className={`h-8 px-3 rounded-lg font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                slideLayoutMode === "image_only"
                  ? "bg-white text-[#023F2F] shadow-2xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Full Image Only</span>
            </button>
          </div>
        </div>

        <form
          ref={heroFormRef}
          onSubmit={handleAddHeroSlide}
          className="p-4 rounded-xl bg-[#f9fbfa] border-2 border-[#023F2F]/15 space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#023F2F]">
              {editingSlideId
                ? "Editing Selected Slide"
                : slideLayoutMode === "image_only"
                  ? "Add Image-Only Banner Slide"
                  : "Add Text + Offer + Image Slide"}
            </span>
            {editingSlideId && (
              <button
                type="button"
                onClick={resetHeroForm}
                className="text-xs text-gray-500 hover:text-gray-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel Edit</span>
              </button>
            )}
          </div>

          {slideLayoutMode === "split_text" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Main Banner Heading *
                </label>
                <input
                  type="text"
                  required
                  value={slideTitle}
                  onChange={(e) => setSlideTitle(e.target.value)}
                  placeholder="যেমন: সকল বোরকা ও আবায়ায়"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Offer Badge (Top Left)
                </label>
                <input
                  type="text"
                  value={slideBadge}
                  onChange={(e) => setSlideBadge(e.target.value)}
                  placeholder="যেমন: ফ্ল্যাট"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Big Discount Text
                </label>
                <input
                  type="text"
                  value={slideDiscount}
                  onChange={(e) => setSlideDiscount(e.target.value)}
                  placeholder="যেমন: ৩০০ / ৩০%"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Gold Offer Tag
                </label>
                <input
                  type="text"
                  value={slideSubtitle}
                  onChange={(e) => setSlideSubtitle(e.target.value)}
                  placeholder="যেমন: টাকা ছাড়"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Duration / Urgency Pill
                </label>
                <input
                  type="text"
                  value={slideDurationBadge}
                  onChange={(e) => setSlideDurationBadge(e.target.value)}
                  placeholder="যেমন: মাত্র ২৪ ঘণ্টার জন্য!"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block font-bold text-gray-700 mb-1">
                  Right Side Description
                </label>
                <input
                  type="text"
                  value={slideDesc}
                  onChange={(e) => setSlideDesc(e.target.value)}
                  placeholder="সংক্ষিপ্ত বিবরণ লিখুন..."
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          )}

          {/* Targeted Link Destination + Button Label (Dropdown Only — Zero Manual Links or Slugs) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">
                Link Destination (Select from Dropdown) *
              </label>
              <select
                value={slideBtnLink}
                onChange={(e) => handleSelectHeroDestination(e.target.value)}
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg font-semibold text-[#023F2F]"
              >
                {slideBtnLink &&
                  !heroDestinationOptions.some((o) => o.href === slideBtnLink) && (
                    <option value={slideBtnLink}>Current Destination</option>
                  )}
                {mergedSectionOptions.length > 0 && (
                  <optgroup label="Homepage Sections">
                    {mergedSectionOptions.map((opt) => (
                      <option key={`hsec-${opt.href}`} value={opt.href}>
                        Section: {opt.label}
                      </option>
                    ))}
                  </optgroup>
                )}
                {categoryFilterOptions.length > 0 && (
                  <optgroup label="Product Categories (Filter Shop Products)">
                    {categoryFilterOptions.map((opt) => (
                      <option key={`hcat-${opt.href}`} value={opt.href}>
                        Category Filter: {opt.label}
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label="Shop All Page">
                  {heroPageOptions.map((opt) => (
                    <option key={`hpage-${opt.href}`} value={opt.href}>
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {slideLayoutMode === "split_text" ? (
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Button Label (Auto from Selection)
                </label>
                <input
                  type="text"
                  value={slideBtnText}
                  onChange={(e) => setSlideBtnText(e.target.value)}
                  placeholder="Button text"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
            ) : (
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Banner Title / Alt Label (Optional)
                </label>
                <input
                  type="text"
                  value={slideTitle}
                  onChange={(e) => setSlideTitle(e.target.value)}
                  placeholder="e.g. Eid Big Promo Banner"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
            )}

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Sort Order
              </label>
              <input
                type="number"
                value={slideOrder}
                onChange={(e) => setSlideOrder(Number(e.target.value) || 0)}
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          {/* Image Upload & Extra Showcase Images */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div
              className={
                slideLayoutMode === "image_only"
                  ? "sm:col-span-2 lg:col-span-3"
                  : "sm:col-span-2"
              }
            >
              <label className="block font-bold text-gray-700 mb-1">
                {slideLayoutMode === "image_only"
                  ? "Full-Width Banner Image URL or Upload *"
                  : "Primary Model Image URL or Upload *"}
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  value={slideImgUrl}
                  onChange={(e) => setSlideImgUrl(e.target.value)}
                  placeholder="https://... অথবা ডানদিক থেকে ফাইল আপলোড করুন"
                  className="flex-1 h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
                <label
                  className="h-9 px-3 bg-white border border-gray-300 rounded-lg flex items-center gap-1 cursor-pointer font-semibold text-[#023F2F]"
                  title="Upload Image"
                >
                  <Upload className="w-3.5 h-3.5 text-[#023F2F]" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          const url = await uploadAdminImageFile(file, {
                            maxWidth: 1400,
                            quality: 0.85,
                          });
                          setSlideImgUrl(url);
                        } catch (err) {
                          alert(
                            err instanceof Error ? err.message : "Upload failed",
                          );
                        } finally {
                          e.target.value = "";
                        }
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            {slideLayoutMode === "split_text" && (
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  2nd &amp; 3rd Showcase Images (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={slideExtraImages}
                    onChange={(e) => setSlideExtraImages(e.target.value)}
                    placeholder="url2, url3 অথবা ডানদিকে আপলোড করুন"
                    className="flex-1 h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                  <label className="h-9 px-3 bg-white border border-gray-300 rounded-lg flex items-center gap-1 cursor-pointer font-semibold text-[#023F2F]">
                    <Upload className="w-3.5 h-3.5 text-[#023F2F]" />
                    <span>Multi</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={async (e) => {
                        const list = Array.from(e.target.files || []);
                        if (list.length === 0) return;
                        try {
                          const urls = await uploadAdminImageBatch(list.slice(0, 3), {
                            maxWidth: 720,
                            quality: 0.84,
                          });
                          const existing = slideExtraImages
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean);
                          setSlideExtraImages([...existing, ...urls].join(", "));
                        } catch (err) {
                          alert(
                            err instanceof Error ? err.message : "Upload failed",
                          );
                        } finally {
                          e.target.value = "";
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={busyKey === "add-slide"}
              className="h-9 px-4 bg-[#023F2F] hover:bg-[#01291e] text-white font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {busyKey === "add-slide" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5 text-[#CD9D3B]" />
              )}
              <span>{editingSlideId ? "Update Slide" : "Add Slide"}</span>
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {heroSlides.map((s) => (
            <div
              key={s.id}
              className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 text-xs"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.imageUrl || s.image || "/brand-logo.png"}
                alt={s.title || "Hero slide"}
                className="w-16 h-16 object-cover rounded-lg border border-gray-200 shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      s.layoutMode === "image_only"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-[#eff6f3] text-[#023F2F]"
                    }`}
                  >
                    {s.layoutMode === "image_only"
                      ? "Image Only"
                      : "Text + Image"}
                  </span>
                  <p className="font-bold text-gray-900 truncate">
                    {s.title || "Banner Image"}
                  </p>
                </div>
                <p className="text-[11px] text-gray-500 truncate">
                  Button: <strong>{s.buttonText}</strong> →{" "}
                  <span className="font-mono">{s.buttonLink}</span>
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditHeroSlide(s)}
                  className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold cursor-pointer inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void onAction("patch", `/admin/v1/hero-slides/${s.id}`, {
                      isActive: !s.isActive,
                    })
                  }
                  className={`px-2 py-1 rounded font-bold cursor-pointer ${
                    s.isActive
                      ? "bg-[#eff6f3] text-[#023F2F]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {s.isActive ? "On" : "Off"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void onAction(
                      "delete",
                      `/admin/v1/hero-slides/${s.id}`,
                      undefined,
                      "ব্যানার স্লাইড মুছে ফেলা হয়েছে",
                    )
                  }
                  className="text-red-500 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
