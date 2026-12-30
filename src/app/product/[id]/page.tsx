import React from "react";
import type { Metadata } from "next";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { getServerSiteConfig } from "@/lib/server-site-config";
import { getServerProductDetail } from "@/lib/server-store-data";

export const revalidate = 30;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const [siteCfg, detail] = await Promise.all([
    getServerSiteConfig(),
    getServerProductDetail(id),
  ]);
  const brand = siteCfg.brandName || "SMRI Atelier";
  const product = detail?.product;

  if (product) {
    return {
      title: product.name,
      description: `Shop ${product.name} at ${brand}. 100% genuine fabric, best price ৳${product.price}. Cash on delivery nationwide.`,
    };
  }

  return {
    title: "Product Details",
    description: `Explore featured collections and handcrafted styles at ${brand}.`,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  const initialData = await getServerProductDetail(id);
  return <ProductDetailClient id={id} initialData={initialData} />;
}
