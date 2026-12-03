"use client";
// The places beside the canvas. Each lies over the canvas, which stays mounted underneath, so a run keeps
// going while another place is open.
import type { CanvasData } from "@/components/canvas/useCanvasData";
import { MonitorsPage } from "@/components/pages/MonitorsPage";
import { LibraryPage } from "@/components/pages/LibraryPage";
import { KnowledgePage } from "@/components/pages/KnowledgePage";
import type { ViewId } from "./Sidebar";
import { SubscriptionPage } from "./pages/SubscriptionPage";
import s from "./shell.module.css";

export function Pages({ view, data }: { view: ViewId; data: CanvasData }) {
  if (view === "canvas") return null;
  return (
    <main className={s.page} data-ui data-view={view}>
      {view === "monitors" && <MonitorsPage data={data} />}
      {view === "library" && <LibraryPage data={data} />}
      {view === "knowledge" && <KnowledgePage data={data} />}
      {view === "subscription" && <SubscriptionPage seed={data.wallet} />}
    </main>
  );
}
