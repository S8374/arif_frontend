"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";

export function AnnouncementMarquee() {
  const { marquees, siteConfig, isBootstrapping } = useStore();

  if (!isBootstrapping && !siteConfig.showMarquee) {
    return null;
  }

  const activeTexts =
    marquees.length > 0
      ? marquees.filter((m) => m.isActive).map((m) => m.text)
      : [
          `Hotline: ${siteConfig.hotline}   💬   WhatsApp: ${siteConfig.whatsappNumber}`,
          "🎉 অরিজিনাল দুবাই চেরি ও সফট নিদা বোরকায় সারাদেশে ক্যাশ অন ডেলিভারি সুবিধা 🎉",
        ];

  if (activeTexts.length === 0) return null;

  return (
    <div
      className="w-full text-white py-2 overflow-hidden border-y border-black/15"
      style={{ backgroundColor: siteConfig.primaryColor || "#023F2F" }}
    >
      <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs sm:text-[13px] font-medium tracking-wide">
        {[...activeTexts, ...activeTexts].map((text, idx) => (
          <span key={idx} className="inline-flex items-center gap-3 px-2">
            <span>{text}</span>
            <span style={{ color: siteConfig.accentColor || "#CD9D3B" }}>•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
