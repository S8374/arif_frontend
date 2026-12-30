import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "All Products Catalog",
  description:
    "Browse all collections, filter by category, price, and size, and sort products effortlessly.",
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white text-xs font-semibold text-gray-500">
          Loading products catalog...
        </div>
      }
    >
      <ShopCatalogClient />
    </Suspense>
  );
}
