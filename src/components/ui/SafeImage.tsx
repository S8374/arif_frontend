"use client";

import React, { useState } from "react";
import Image, { ImageProps } from "next/image";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=600&auto=format&fit=crop&q=78";

const BLUR_SHIMMER_DATA_URL =
  "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 10'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' x2='1' y1='0' y2='1'%3E%3Cstop stop-color='%23f3f6f4' offset='0%25'/%3E%3Cstop stop-color='%23e8eeeb' offset='50%25'/%3E%3Cstop stop-color='%23f3f6f4' offset='100%25'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='8' height='10' fill='url(%23g)'/%3E%3C/svg%3E";

interface SafeImageProps extends Omit<ImageProps, "onError"> {
  fallbackSrc?: string;
  targetWidth?: number;
  imageQuality?: number;
}

function optimizeImageUrl(
  rawUrl: string,
  targetWidth: number,
  quality: number,
): { url: string; isDirectCdnOrInline: boolean } {
  if (!rawUrl) {
    return { url: rawUrl, isDirectCdnOrInline: false };
  }
  if (
    rawUrl.startsWith("data:") ||
    rawUrl.startsWith("blob:") ||
    rawUrl.startsWith("/api/backend/")
  ) {
    return { url: rawUrl, isDirectCdnOrInline: true };
  }
  if (/^https?:\/\//i.test(rawUrl)) {
    try {
      const parsed = new URL(rawUrl);
      if (
        parsed.hostname === "images.unsplash.com" ||
        parsed.hostname === "plus.unsplash.com"
      ) {
        parsed.searchParams.set("auto", "format");
        parsed.searchParams.set("fit", "crop");
        parsed.searchParams.set("w", String(targetWidth));
        parsed.searchParams.set("q", String(quality));
        return { url: parsed.toString(), isDirectCdnOrInline: true };
      }
      return { url: rawUrl, isDirectCdnOrInline: true };
    } catch {
      return { url: rawUrl, isDirectCdnOrInline: true };
    }
  }
  return { url: rawUrl, isDirectCdnOrInline: false };
}

/** Wrapper around next/image with direct CDN sizing, blur placeholder, and graceful fallback. */
export function SafeImage({
  src,
  alt,
  fallbackSrc = FALLBACK_IMAGE,
  targetWidth = 480,
  imageQuality = 78,
  priority,
  decoding = "async",
  ...props
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const srcString = typeof src === "string" ? src.trim() : "";
  const rawEffective =
    !srcString || failedSrc === srcString ? fallbackSrc : srcString;

  const { url: optimizedSrc, isDirectCdnOrInline } = optimizeImageUrl(
    rawEffective,
    targetWidth,
    imageQuality,
  );

  const canBlur =
    !rawEffective.startsWith("data:") &&
    !props.placeholder &&
    targetWidth >= 160;

  return (
    <Image
      {...props}
      src={optimizedSrc}
      alt={alt || "SMRI Atelier Product"}
      priority={priority}
      decoding={decoding}
      fetchPriority={priority ? "high" : props.fetchPriority}
      placeholder={canBlur ? "blur" : props.placeholder}
      blurDataURL={canBlur ? BLUR_SHIMMER_DATA_URL : props.blurDataURL}
      unoptimized={props.unoptimized ?? isDirectCdnOrInline}
      onError={() => {
        if (srcString && failedSrc !== srcString) {
          setFailedSrc(srcString);
        }
      }}
    />
  );
}
