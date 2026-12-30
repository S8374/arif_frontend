import React from "react";
import type { Metadata } from "next";
import { WishlistClient } from "@/components/wishlist/WishlistClient";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "My Wishlist",
  description: "View your saved favorite items in your wishlist.",
};

export default function WishlistPage() {
  return <WishlistClient />;
}
