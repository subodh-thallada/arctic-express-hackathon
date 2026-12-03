"use client";
import { Suspense } from "react";
import { IntelligenceView } from "@/components/intelligence/IntelligenceView";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <IntelligenceView />
    </Suspense>
  );
}
