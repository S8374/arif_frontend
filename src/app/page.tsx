import React from "react";
import type { Metadata } from "next";
import { HomeClient } from "@/components/home/HomeClient";
import { getServerSiteConfig, resolveBrandTitle } from "@/lib/server-site-config";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getServerSiteConfig();
  return {
    title: {
      absolute: resolveBrandTitle(cfg),
    },
    description: cfg.footerAbout || undefined,
  };
}

export default function HomePage() {
  return <HomeClient />;
}
