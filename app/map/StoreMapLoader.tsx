"use client";
import dynamic from "next/dynamic";

const StoreMap = dynamic(() => import("@/components/StoreMap"), { ssr: false });

export default function StoreMapLoader() {
  return <StoreMap />;
}
