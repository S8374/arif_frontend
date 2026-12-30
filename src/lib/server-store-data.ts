import { cache } from "react";
import type {
  CategoryItem,
  HomeSection,
  MarqueeItem,
  NavbarItem,
  Product,
  SiteConfig,
  SlideItem,
} from "@/types/ecommerce";

export interface ServerPublicStoreData {
  siteConfig: SiteConfig;
  navbarItems: NavbarItem[];
  marquees: MarqueeItem[];
  heroSlides: SlideItem[];
  categories: CategoryItem[];
  sections: HomeSection[];
  products: Product[];
}

export interface ServerProductDetailPayload {
  product: Product;
  relatedProducts: Product[];
  topSellingProducts: Product[];
}

/**
 * Fetches and deduplicates the public catalog snapshot per request and caches
 * it across requests via Next.js Data Cache (30s revalidate + on-demand tag).
 */
export const getServerPublicStore = cache(
  async (): Promise<ServerPublicStoreData | null> => {
    const { getBackendBaseUrl } = await import("@/lib/backend-url");
    const backendBase = getBackendBaseUrl();

    try {
      const res = await fetch(`${backendBase}/store/v1/public-bootstrap`, {
        next: { revalidate: 30, tags: ["store-public"] },
        signal: AbortSignal.timeout(4500),
      });
      if (!res.ok) return null;
      const json = await res.json();
      const data = json?.data;
      if (!data || !data.siteConfig) return null;
      return data as ServerPublicStoreData;
    } catch {
      return null;
    }
  },
);

/**
 * Fetches cached public product details without recording a server-bot view.
 */
export const getServerProductDetail = cache(
  async (slugOrId: string): Promise<ServerProductDetailPayload | null> => {
    const { getBackendBaseUrl } = await import("@/lib/backend-url");
    const backendBase = getBackendBaseUrl();

    try {
      const res = await fetch(
        `${backendBase}/store/v1/products/${encodeURIComponent(slugOrId)}?trackView=false`,
        {
          next: { revalidate: 30, tags: ["store-public"] },
          signal: AbortSignal.timeout(4000),
        },
      );
      if (!res.ok) return null;
      const json = await res.json();
      const data = json?.data;
      if (!data?.product) return null;
      return data as ServerProductDetailPayload;
    } catch {
      return null;
    }
  },
);
