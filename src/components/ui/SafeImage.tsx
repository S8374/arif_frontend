"use client";

import React, { useState } from "react";
import Image, { ImageProps } from "next/image";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=800&auto=format&fit=crop&q=80";

interface SafeImageProps extends Omit<ImageProps, "onError"> {
  fallbackSrc?: string;
}

/** Wrapper around next/image supporting external URLs, data URIs, and graceful fallback. */
export function SafeImage({
  src,
  alt,
  fallbackSrc = FALLBACK_IMAGE,
  ...props
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const srcString = typeof src === "string" ? src.trim() : "";
  const effectiveSrc =
    !srcString || failedSrc === srcString ? fallbackSrc : srcString;

  const isDataOrArbitraryExternal =
    typeof effectiveSrc === "string" &&
    (effectiveSrc.startsWith("data:") ||
      (effectiveSrc.startsWith("http") &&
        !effectiveSrc.includes("images.unsplash.com")));

  return (
    <Image
      {...props}
      src={effectiveSrc}
      alt={alt || "SMRI Atelier Product"}
      unoptimized={props.unoptimized ?? isDataOrArbitraryExternal}
      onError={() => {
        if (srcString && failedSrc !== srcString) {
          setFailedSrc(srcString);
        }
      }}
    />
  );
}
