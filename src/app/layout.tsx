import type { Metadata } from "next";
import React from "react";
import {
  Cormorant_Garamond,
  Hind_Siliguri,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { Providers } from "@/components/Providers";
import {
  getServerSiteConfig,
  resolveBrandTitle,
  resolveFaviconHref,
} from "@/lib/server-site-config";
import { getServerPublicStore } from "@/lib/server-store-data";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getServerSiteConfig();
  const faviconHref = resolveFaviconHref(cfg);

  return {
    title: {
      default: resolveBrandTitle(cfg),
      template: `%s | ${cfg.brandName || "SMRI Atelier"}`,
    },
    description:
      cfg.footerAbout ||
      "Discover handcrafted Dubai Cherry Abayas, Sabiha Gown Borka, Embroidery Borka, and Luxury Ladies Bags with nationwide Cash on Delivery in Bangladesh.",
    icons: {
      icon: [{ url: faviconHref }],
      shortcut: [{ url: faviconHref }],
      apple: [{ url: faviconHref }],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialPublicStore = await getServerPublicStore();
  const cfg = initialPublicStore?.siteConfig;

  return (
    <html
      lang="en"
      className={`h-full antialiased ${plusJakarta.variable} ${cormorant.variable} ${hindSiliguri.variable}`}
      style={
        {
          "--color-primary": cfg?.primaryColor || "#023F2F",
          "--color-accent": cfg?.accentColor || "#CD9D3B",
          "--color-band": cfg?.categoryBandColor || "#436658",
        } as React.CSSProperties
      }
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preconnect"
          href="https://images.unsplash.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body
        className="min-h-full flex flex-col font-sans bg-white text-[#141917] selection:bg-[#023F2F] selection:text-white"
        suppressHydrationWarning
      >
        <Providers initialPublicStore={initialPublicStore}>{children}</Providers>
      </body>
    </html>
  );
}
