import React from "react";
import { HomeClient } from "@/components/home/HomeClient";

export const revalidate = 30;

export default function HomePage() {
  return <HomeClient />;
}
