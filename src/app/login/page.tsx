import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSessionUser } from "@/lib/server-auth";
import { LoginClient } from "@/components/auth/LoginClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In or Create Account",
  description:
    "Sign in or register to track orders, sync device activity, and manage your account.",
};

export default async function LoginPage() {
  const user = await getServerSessionUser();
  if (user) {
    redirect(user.role === "admin" ? "/admin" : "/account");
  }
  return <LoginClient />;
}
