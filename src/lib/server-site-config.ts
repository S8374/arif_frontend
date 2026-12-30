import { cache } from "react";
import type { SiteConfig } from "@/types/ecommerce";
import { getServerPublicStore } from "@/lib/server-store-data";

export interface ServerSiteConfig {
  brandName: string;
  brandSubtitle: string;
  siteTitle?: string;
  logoUrl: string;
  faviconUrl?: string;
  footerAbout?: string;
  updatedAt?: string;
}

const FALLBACK_CONFIG: ServerSiteConfig = {
  brandName: "SMRI Atelier",
  brandSubtitle: "Modest & Luxury",
  siteTitle: "",
  logoUrl: "/brand-logo.png",
  faviconUrl: "/brand-logo.png",
  footerAbout:
    "Discover handcrafted Dubai Cherry Abayas, Sabiha Gown Borka, Embroidery Borka, and Luxury Ladies Bags with nationwide Cash on Delivery in Bangladesh.",
};

export const getServerSiteConfig = cache(
  async (): Promise<ServerSiteConfig> => {
    const publicStore = await getServerPublicStore();
    if (publicStore?.siteConfig?.brandName) {
      const cfg = publicStore.siteConfig;
      return {
        brandName: cfg.brandName,
        brandSubtitle: cfg.brandSubtitle || "",
        siteTitle: cfg.siteTitle || "",
        logoUrl: cfg.logoUrl || "/brand-logo.png",
        faviconUrl: cfg.faviconUrl || cfg.logoUrl || "/brand-logo.png",
        footerAbout: cfg.footerAbout || FALLBACK_CONFIG.footerAbout,
        updatedAt: cfg.updatedAt,
      };
    }

    const { getBackendBaseUrl } = await import("@/lib/backend-url");
    const backendBase = getBackendBaseUrl();

    try {
      const res = await fetch(`${backendBase}/store/v1/site-config`, {
        next: { revalidate: 30, tags: ["store-public"] },
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const json = await res.json();
        const cfg = json?.data as Partial<SiteConfig> | undefined;
        if (cfg && cfg.brandName) {
          return {
            brandName: cfg.brandName,
            brandSubtitle: cfg.brandSubtitle || "",
            siteTitle: cfg.siteTitle || "",
            logoUrl: cfg.logoUrl || "/brand-logo.png",
            faviconUrl: cfg.faviconUrl || cfg.logoUrl || "/brand-logo.png",
            footerAbout: cfg.footerAbout || FALLBACK_CONFIG.footerAbout,
            updatedAt: cfg.updatedAt,
          };
        }
      }
    } catch {
      // Graceful fallback when backend is offline during static pre-rendering
    }

    return FALLBACK_CONFIG;
  },
);

export function resolveBrandTitle(cfg: ServerSiteConfig): string {
  const explicit = (cfg.siteTitle || "").trim();
  if (explicit) return explicit;
  const sub = (cfg.brandSubtitle || "").trim();
  return sub ? `${cfg.brandName} | ${sub}` : cfg.brandName;
}

export function resolveFaviconHref(cfg: ServerSiteConfig): string {
  const version = encodeURIComponent(
    cfg.updatedAt || cfg.faviconUrl?.slice(0, 24) || "1",
  );
  return `/api/favicon?v=${version}`;
}
