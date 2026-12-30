import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSessionUser } from "@/lib/server-auth";
import { AccountDashboardClient } from "@/components/account/AccountDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account Dashboard",
  description:
    "View order history, restored device activity, wishlist, and account settings.",
};

export default async function AccountPage() {
  const user = await getServerSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role === "admin") {
    redirect("/admin");
  }
  return <AccountDashboardClient />;
}
