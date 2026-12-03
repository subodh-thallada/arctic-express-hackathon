"use client";
// The places beside the canvas. Each lies over the canvas, which stays mounted underneath, so a run keeps
// going while another place is open.
import type { CanvasData } from "@/components/canvas/useCanvasData";
import type { LibraryClip } from "@/lib/library";
import type { ViewId } from "./Sidebar";
import { MonitorsPage } from "./pages/MonitorsPage";
import { LibraryPage } from "./pages/LibraryPage";
import { SubscriptionPage } from "./pages/SubscriptionPage";
import s from "./shell.module.css";

export type PageProps = { data: CanvasData; past: LibraryClip[]; go: (v: ViewId) => void };

export function Pages({ view, ...p }: PageProps & { view: ViewId }) {
  if (view === "canvas") return null;
  return (
    <main className={s.page} data-ui data-view={view}>
      {view === "monitors" && <MonitorsPage {...p} />}
      {view === "library" && <LibraryPage {...p} />}
      {view === "subscription" && <SubscriptionPage {...p} />}
    </main>
  );
}
