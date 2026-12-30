import React from "react";
import type { Metadata } from "next";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { getServerSiteConfig } from "@/lib/server-site-config";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { getBackendBaseUrl } = await import("@/lib/backend-url");
  const backendBase = getBackendBaseUrl();
  const siteCfg = await getServerSiteConfig();
  const brand = siteCfg.brandName || "SMRI Atelier";

  try {
    const res = await fetch(
      `${backendBase}/store/v1/products/${encodeURIComponent(id)}`,
      { cache: "no-store", signal: AbortSignal.timeout(2000) },
    );
    if (res.ok) {
      const json = await res.json();
      const product = json?.data?.product;
      if (product) {
        return {
          title: product.name,
          description: `Shop ${product.name} at ${brand}. 100% genuine fabric, best price ৳${product.price}. Cash on delivery nationwide.`,
        };
      }
    }
  } catch {
    // Graceful fallback when metadata fetches offline during build
  }

  return {
    title: "Product Details",
    description: `Explore featured collections and handcrafted styles at ${brand}.`,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <ProductDetailClient id={id} />;
}
