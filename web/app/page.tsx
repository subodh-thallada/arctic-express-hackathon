"use client";
import { Suspense } from "react";
import { Pipeline } from "@/components/pipeline/Pipeline";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Pipeline />
    </Suspense>
  );
}
