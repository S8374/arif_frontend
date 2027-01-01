"use client";

import React from "react";
import { Truck, RotateCcw, ShieldCheck, Headphones, Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const ICON_MAP = {
  Truck,
  RotateCcw,
  ShieldCheck,
  Headphones,
  Sparkles,
};

export function TrustFeaturesBar() {
  const { siteConfig } = useStore();
  const items =
    siteConfig.trustFeatures && siteConfig.trustFeatures.length > 0
      ? siteConfig.trustFeatures
      : [
          {
            icon: "Truck",
            title: "Fast Delivery",
            subtitle: "All Over Bangladesh",
          },
          {
            icon: "RotateCcw",
            title: "Easy Exchange",
            subtitle: "7 Days Return Policy",
          },
          {
            icon: "ShieldCheck",
            title: "Original Fabric",
            subtitle: "100% Dubai Cherry & Nida",
          },
          {
            icon: "Headphones",
            title: "24/7 Support",
            subtitle: "Dedicated WhatsApp Help",
          },
        ];

  return (
    <section className="w-full bg-[#f8faf9] border-t border-gray-200 py-7 sm:py-9 px-3 sm:px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {items.map((item, idx) => {
          const positionalIcons = [Truck, RotateCcw, ShieldCheck, Headphones];
          const Icon =
            ICON_MAP[item.icon as keyof typeof ICON_MAP] ||
            positionalIcons[idx % positionalIcons.length];
          return (
            <div
              key={idx}
              className="flex items-center gap-3 p-2.5 sm:p-3 rounded-xl bg-white border border-gray-200/70 shadow-2xs"
            >
              <div
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[#eff6f3] border border-[#023F2F]/15 flex items-center justify-center shrink-0"
                style={{ color: siteConfig.primaryColor || "#023F2F" }}
              >
                <Icon className="w-5 h-5 stroke-[1.7]" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-[#141917] leading-tight">
                  {item.title}
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                  {item.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
