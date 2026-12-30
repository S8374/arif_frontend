"use client";

import React from "react";
import { Phone, Mail, Truck } from "lucide-react";

export function TopBar() {
  return (
    <div className="bg-[#052118] text-[#d1fae5] text-xs border-b border-[#0f382a] py-1.5 px-3 sm:px-6 w-full max-w-full overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-[11px] sm:text-xs">
        {/* Left info */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <a
            href="tel:+8801800000000"
            className="flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-orange-400" />
            <span className="font-medium">Hotline: +880 1800-000000</span>
          </a>
          <span className="hidden md:inline-block text-[#134e3a]">|</span>
          <a
            href="mailto:support@smri-atelier.com"
            className="hidden md:flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-orange-400" />
            <span>support@smri-atelier.com</span>
          </a>
        </div>

        {/* Center message / Announcement */}
        <div className="hidden lg:flex items-center gap-1.5 text-amber-300 font-medium text-[11px] truncate">
          <Truck className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          <span>Nationwide Cash on Delivery & 7-Day Return</span>
        </div>

        {/* Right info */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          <a
            href="#track-order"
            className="hover:text-white transition-colors flex items-center gap-1"
          >
            <Truck className="w-3 h-3 text-emerald-400 sm:hidden" />
            <span>Track Order</span>
          </a>
          <span className="text-[#134e3a]">|</span>
          <span className="bg-[#0b3b2c] px-2 py-0.5 rounded text-[10px] font-bold text-amber-300">
            BDT (৳)
          </span>
        </div>
      </div>
    </div>
  );
}
