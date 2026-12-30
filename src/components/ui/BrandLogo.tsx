"use client";

import React from "react";
import Image from "next/image";
import { useStore } from "@/context/StoreContext";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  compact?: boolean;
}

/** Brand crest synchronized live with SiteConfig in PostgreSQL (logoUrl, brandName, colors). */
export function BrandLogo({
  variant = "dark",
  size = "md",
  compact = false,
}: BrandLogoProps) {
  const { siteConfig } = useStore();
  const isLight = variant === "light";

  const iconSizes = {
    sm: "w-9 h-7 sm:w-10 sm:h-8",
    md: "w-11 h-8 sm:w-13 sm:h-9",
    lg: "w-14 h-10 sm:w-16 sm:h-12",
  }[size];

  const brandName = (siteConfig.brandName || "SMRI Atelier").trim();
  const nameWords = brandName.split(/\s+/);
  const firstWord = nameWords[0] || "SMRI";
  const restWords = nameWords.slice(1).join(" ");

  const logoSrc = siteConfig.logoUrl?.trim() || "/brand-logo.png";
  const unoptimizedLogo =
    logoSrc.startsWith("data:") || logoSrc.startsWith("http");

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 group shrink-0">
      <div
        className={`relative ${iconSizes} shrink-0 transition-transform duration-300 group-hover:scale-105 ${
          isLight ? "bg-white rounded-lg p-1 shadow-xs" : ""
        }`}
      >
        <Image
          src={logoSrc}
          alt={`${brandName} Logo`}
          fill
          sizes="64px"
          unoptimized={unoptimizedLogo}
          className="object-contain"
          priority
        />
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-display font-bold tracking-tight ${
              size === "sm"
                ? "text-base sm:text-lg"
                : size === "lg"
                  ? "text-xl sm:text-2xl"
                  : "text-lg sm:text-[22px]"
            }`}
            style={{ color: isLight ? "#ffffff" : siteConfig.primaryColor }}
          >
            {firstWord}{" "}
            {restWords && (
              <span style={{ color: siteConfig.accentColor }}>{restWords}</span>
            )}
          </span>
          <span
            className={`font-sans text-[8px] sm:text-[9px] font-semibold tracking-[0.22em] uppercase mt-0.5 ${
              isLight ? "text-emerald-200/80" : "text-gray-500"
            }`}
          >
            {siteConfig.brandSubtitle || "Modest & Luxury"}
          </span>
        </div>
      )}
    </div>
  );
}
