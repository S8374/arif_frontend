import React from "react";
import type { Metadata } from "next";
import { TokenReviewClient } from "@/components/product/TokenReviewClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Submit Verified Product Review",
  description:
    "Share your verified purchase review using your exclusive review invitation link.",
};

export default async function ReviewByTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <TokenReviewClient token={token} />;
}
