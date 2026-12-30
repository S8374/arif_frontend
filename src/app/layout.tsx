import type { Metadata } from "next";
import React from "react";
import { Providers } from "@/components/Providers";
import {
  getServerSiteConfig,
  resolveBrandTitle,
  resolveFaviconHref,
} from "@/lib/server-site-config";
import "./globals.css";

export const dynamic = "force-dynamic";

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body
        className="min-h-full flex flex-col font-sans bg-white text-[#141917] selection:bg-[#023F2F] selection:text-white"
        suppressHydrationWarning
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
