import { Suspense } from "react";
import { Canvas } from "@/components/canvas/Canvas";

export default function Page() {
  return (
    <Suspense>
      <Canvas />
    </Suspense>
  );
}
