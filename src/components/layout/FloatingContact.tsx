"use client";

import React from "react";
import { Phone } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function FloatingContact() {
  const { siteConfig } = useStore();
  const cleanWa = (siteConfig.whatsappNumber || "+8801800000000").replace(
    /[^0-9]/g,
    "",
  );
  const cleanTel = (siteConfig.hotline || "+8801800000000").replace(
    /[^+0-9]/g,
    "",
  );

  return (
    <div className="fixed right-3 sm:right-5 bottom-24 lg:bottom-6 z-40 flex flex-col gap-2 items-center">
      <a
        href={`https://wa.me/${cleanWa}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="w-11 h-11 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5b] text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
      >
        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
          <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.453 3.484 1.328 5l-1.391 5.078 5.203-1.359c1.469.797 3.125 1.219 4.828 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.828 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.188.141-1.922-.094-.453-.141-1.047-.328-1.813-.656-3.219-1.391-5.313-4.641-5.469-4.859-.156-.219-1.313-1.734-1.313-3.313s.813-2.344 1.109-2.672c.297-.328.641-.406.859-.406s.438.016.625.016c.203 0 .484-.078.75.563.266.656.922 2.25 1 2.406.078.156.125.344.016.563-.109.219-.156.344-.313.531-.156.188-.328.422-.469.563-.156.156-.328.328-.141.656.188.328.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.625 1.609.328.156.516.125.703-.094.188-.219.813-.953 1.031-1.281.219-.328.438-.281.734-.172.297.109 1.891.891 2.219 1.047.328.156.547.234.625.359.078.125.078.75-.172 1.453z" />
        </svg>
      </a>

      <a
        href={siteConfig.messengerUrl || "https://m.me/"}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on Messenger"
        className="w-11 h-11 rounded-2xl bg-[#0084FF] hover:bg-[#0073e6] text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
      >
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12 2C6.477 2 2 6.145 2 11.259c0 2.914 1.453 5.515 3.726 7.213V22l3.408-1.871c.905.25 1.864.389 2.866.389 5.523 0 10-4.145 10-9.259C22 6.145 17.523 2 12 2zm1.06 12.444l-2.548-2.718-4.97 2.718 5.468-5.804 2.61 2.718 4.908-2.718-5.468 5.804z" />
        </svg>
      </a>

      <a
        href={`tel:${cleanTel}`}
        aria-label="Call Support"
        className="w-11 h-11 rounded-2xl text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform border"
        style={{
          backgroundColor: siteConfig.primaryColor || "#023F2F",
          borderColor: siteConfig.accentColor || "#CD9D3B",
        }}
      >
        <Phone
          className="w-4 h-4 sm:w-5 sm:h-5"
          style={{ color: siteConfig.accentColor || "#CD9D3B" }}
        />
      </a>
    </div>
  );
}
