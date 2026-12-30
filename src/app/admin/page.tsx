import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSessionUser } from "@/lib/server-auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Control Center",
  description:
    "Manage branding, logo, favicon, site title, navbar, marquee, sections, categories, products, delivery fees, and orders.",
};

export default async function AdminPage() {
  const user = await getServerSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "admin") {
    redirect("/account");
  }
  return <AdminDashboardClient />;
}
