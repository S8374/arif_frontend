"use client";

import React, { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { HeroSlider } from "@/components/home/HeroSlider";
import { AnnouncementMarquee } from "@/components/home/AnnouncementMarquee";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { ProductSection } from "@/components/home/ProductSection";
import { TrustFeaturesBar } from "@/components/home/TrustFeaturesBar";
import { useStore } from "@/context/StoreContext";
import { HomeSection, Product } from "@/types/ecommerce";
import {
  buildUserInterestProfile,
  getSmartRecommendations,
  sortProductsByEngagement,
} from "@/lib/smartRecommendations";
import { Sparkles } from "lucide-react";

const QuickViewModal = dynamic(
  () =>
    import("@/components/home/QuickViewModal").then((m) => m.QuickViewModal),
  { ssr: false },
);

export function HomeClient() {
  const {
    products,
    sections,
    categories,
    activities,
    wishlist: wishlistRecords,
    cart,
    orders,
    isBootstrapping,
    resetSearchFilters,
  } = useStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null,
  );

  const wishlistIds = useMemo(
    () => wishlistRecords.map((w) => w.productId),
    [wishlistRecords],
  );

  const interestProfile = useMemo(
    () =>
      buildUserInterestProfile({
        activities,
        products,
        wishlist: wishlistIds,
        cart,
        orders,
      }),
    [activities, products, wishlistIds, cart, orders],
  );

  const personalizedPicks = useMemo(
    () =>
      getSmartRecommendations({
        products,
        activities,
        wishlist: wishlistIds,
        cart,
        orders,
        limit: 8,
      }).map((r) => r.product),
    [products, activities, wishlistIds, cart, orders],
  );

  const resolveSectionProducts = (section: HomeSection): Product[] => {
    let matched: Product[];
    if (section.filterType === "isNew") {
      matched = products.filter((p) => p.isNew);
    } else if (section.filterType === "isTopSelling") {
      matched = products.filter((p) => p.isTopSelling || p.isFeatured);
    } else if (section.filterType === "isFeatured") {
      matched = products.filter((p) => p.isFeatured);
    } else if (section.filterType === "category" && section.filterCategorySlug) {
      matched = products.filter(
        (p) =>
          p.categorySlug === section.filterCategorySlug ||
          p.category
            .toLowerCase()
            .includes(section.filterCategorySlug!.replace(/-/g, " ")),
      );
    } else {
      matched = products;
    }
    return sortProductsByEngagement(matched);
  };

  const resolveSectionViewAllHref = (section: HomeSection): string => {
    if (section.filterType === "category" && section.filterCategorySlug) {
      return `/shop?category=${encodeURIComponent(section.filterCategorySlug)}`;
    }
    if (section.filterType === "isNew") {
      return "/shop?collection=new";
    }
    if (section.filterType === "isTopSelling") {
      return "/shop?collection=top-selling";
    }
    if (section.filterType === "isFeatured") {
      return "/shop?collection=featured";
    }
    return "/shop";
  };

  const visibleSections = useMemo(
    () => sections.filter((s) => s.isVisible !== false),
    [sections],
  );

  const activeCategoryObj = categories.find((c) => c.slug === activeCategory);
  const hasDedicatedSection = visibleSections.some(
    (s) => s.filterCategorySlug === activeCategory,
  );
  const filteredCategoryProducts =
    activeCategory !== "all" && !hasDedicatedSection
      ? sortProductsByEngagement(
          products.filter(
            (p) =>
              p.categorySlug === activeCategory ||
              (p.category || "")
                .toLowerCase()
                .includes(activeCategory.replace(/-/g, " ")),
          ),
        )
      : [];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141917] font-sans selection:bg-[#023F2F] selection:text-white w-full max-w-full overflow-x-clip">
      <Header
        onSearch={() => resetSearchFilters()}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        activeCategory={activeCategory}
        onSelectCategory={(cat) => setActiveCategory(cat)}
      />

      <MobileNav
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onSelectCategory={(cat) => setActiveCategory(cat)}
      />

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}

      <main className="flex-1 bg-white">
        <HeroSlider />
        <AnnouncementMarquee />
        <CategoryGrid
          onSelectCategory={(cat) => setActiveCategory(cat)}
        />

        {filteredCategoryProducts.length > 0 && (
          <ProductSection
            id={`cat-${activeCategory}`}
            title={activeCategoryObj?.name || activeCategory}
            products={filteredCategoryProducts}
            initialLimit={12}
            viewAllHref={`/shop?category=${encodeURIComponent(activeCategory)}`}
            onQuickView={(p) => setQuickViewProduct(p)}
          />
        )}

        {interestProfile.hasSignals && personalizedPicks.length > 0 && (
          <div className="scroll-mt-20">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-4 -mb-3 sm:-mb-4 flex justify-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F] text-[11px] font-bold border border-[#023F2F]/15">
                <Sparkles className="w-3.5 h-3.5 text-[#CD9D3B]" />
                <span>আপনার সাম্প্রতিক সার্চ ও ব্রাউজিং অ্যাক্টিভিটি থেকে সাজানো</span>
              </span>
            </div>
            <ProductSection
              id="picked-for-you"
              title="Picked For You"
              subtitle="আপনার পছন্দের ক্যাটাগরি ও পূর্বের সার্চ অনুযায়ী"
              products={personalizedPicks}
              initialLimit={4}
              viewAllHref="/shop?sort=smart"
              onQuickView={(p) => setQuickViewProduct(p)}
            />
          </div>
        )}

        {isBootstrapping && visibleSections.length === 0 ? (
          <>
            <ProductSection
              title="Featured Collections"
              products={[]}
              initialLimit={8}
              isLoading={true}
            />
            <ProductSection
              title="New Arrivals"
              products={[]}
              initialLimit={4}
              isLoading={true}
            />
          </>
        ) : (
          visibleSections.map((section, idx) => (
            <div
              key={section.id}
              id={
                section.filterCategorySlug
                  ? `cat-${section.filterCategorySlug}`
                  : undefined
              }
              className={`scroll-mt-20 ${
                idx >= 2 ? "[content-visibility:auto] [contain-intrinsic-size:auto_520px]" : ""
              }`}
            >
              <ProductSection
                id={section.key}
                title={section.title}
                subtitle={section.subtitle}
                products={resolveSectionProducts(section)}
                initialLimit={section.initialLimit}
                viewAllHref={resolveSectionViewAllHref(section)}
                prioritizeImages={idx === 0}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            </div>
          ))
        )}

        <TrustFeaturesBar />
      </main>

      <FloatingContact />
      <Footer />
    </div>
  );
}
