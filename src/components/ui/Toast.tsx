"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const VARIANT_CONFIG = {
  success: {
    label: "Success",
    stripeCls: "bg-[#023F2F]",
    badgeCls: "bg-[#eff6f3] text-[#023F2F] border-[#023F2F]/15",
    titleCls: "text-[#023F2F]",
    progressCls: "bg-[#CD9D3B]",
    Icon: CheckCircle2,
  },
  error: {
    label: "Notice",
    stripeCls: "bg-red-600",
    badgeCls: "bg-red-50 text-red-600 border-red-200",
    titleCls: "text-red-700",
    progressCls: "bg-red-500",
    Icon: AlertCircle,
  },
  info: {
    label: "Update",
    stripeCls: "bg-[#CD9D3B]",
    badgeCls: "bg-[#fbf6ea] text-[#9a721f] border-[#CD9D3B]/30",
    titleCls: "text-[#9a721f]",
    progressCls: "bg-[#023F2F]",
    Icon: Info,
  },
} as const;

export function Toast() {
  const { toast, dismissToast } = useStore();

  if (!toast) return null;

  const cfg = VARIANT_CONFIG[toast.variant];
  const Icon = cfg.Icon;

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="fixed top-3 inset-x-3 sm:left-auto sm:top-5 sm:right-5 sm:w-[370px] z-[120] pointer-events-auto animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div className="relative overflow-hidden rounded-xl bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-[0_14px_38px_rgba(2,63,47,0.16)]">
        <div className="flex items-start gap-3 px-3.5 py-3">
          <span
            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${cfg.badgeCls}`}
          >
            <Icon className="w-4 h-4" />
          </span>

          <div className="flex-1 min-w-0 pr-1">
            <p
              className={`text-[10px] font-extrabold uppercase tracking-wider leading-none mb-1 ${cfg.titleCls}`}
            >
              {cfg.label}
            </p>
            <p className="text-xs sm:text-[13px] font-semibold text-gray-800 leading-snug break-words">
              {toast.message}
            </p>
          </div>

          <button
            type="button"
            onClick={dismissToast}
            aria-label="Close notification"
            className="w-6 h-6 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className={`h-[3px] w-full animate-toast-progress ${cfg.progressCls}`} />
        <div
          className={`absolute left-0 top-0 bottom-0 w-1 ${cfg.stripeCls}`}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
