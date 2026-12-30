import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { resolveServerSessionResult } from "@/lib/server-auth";
import { AccountDashboardClient } from "@/components/account/AccountDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account Dashboard",
  description:
    "View order history, restored device activity, wishlist, and account settings.",
};

export default async function AccountPage() {
  const session = await resolveServerSessionResult();
  if (session.status === "unauthorized") {
    redirect("/login");
  }
  if (session.status === "authenticated" && session.user.role === "admin") {
    redirect("/admin");
  }
  return (
    <AccountDashboardClient
      initialVerifiedUser={session.status === "authenticated" ? session.user : null}
    />
  );
}
