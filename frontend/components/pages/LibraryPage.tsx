"use client";
// LIBRARY, a page of the side panel (168): every clip Past holds, four across and large. Each plays silently
// under the pointer and opens large with sound on a click; under it, the trend that caused it, its score, the
// day, and where it was posted. Same data as the canvas.
import { useRef, useState } from "react";
import { Check, Play } from "lucide-react";
import s from "@/components/canvas/canvas.module.css";
import { ChannelMark, Player } from "@/components/canvas/Canvas";
import type { CanvasData } from "@/components/canvas/useCanvasData";
import { shortDate, type LibraryClip } from "@/lib/library";
import { libraryClips } from "./library";
import { PageHeader } from "./PageHeader";

const TABS = ["All", "This run"] as const;

export function LibraryPage({ data }: { data: CanvasData | null }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const all = libraryClips(data?.proposals ?? [], data?.activity ?? []);
  // "This run" is what Kairos posted since the website went in: the clips that carry a channel.
  const clips = tab === "All" ? all : all.filter((c) => c.channels?.length);
  return (
    <section aria-label="Library" style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 1120, padding: "16px 28px 48px" }}>
      <PageHeader title="Library" count={`${all.length} videos`} tabs={TABS} tab={tab} onTab={setTab} />
      {!clips.length && <p style={{ margin: "8px 4px", opacity: 0.55 }}>Nothing posted in this run yet. A video joins here once it is approved.</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 24, padding: "0 4px" }}>
        {clips.map((c) => <Clip key={c.id} c={c} />)}
      </div>
    </section>
  );
}

function Clip({ c }: { c: LibraryClip }) {
  const [big, setBig] = useState<DOMRect | null>(null);
  const clip = useRef<HTMLVideoElement>(null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
      <button
        type="button"
        className={s.pastArt}
        aria-label={`Play ${c.trend}`}
        style={{ padding: 0, border: 0, cursor: "pointer" }}
        onMouseEnter={() => void clip.current?.play().catch(() => {})}
        onMouseLeave={() => { const v = clip.current; if (v) { v.pause(); v.currentTime = 0; } }}
        onClick={(e) => { clip.current?.pause(); setBig((clip.current ?? e.currentTarget).getBoundingClientRect()); }}
      >
        <video ref={clip} src={c.src} poster={c.poster} muted loop playsInline preload="none" />
        <Play />
      </button>
      <b style={{ fontSize: 14, fontWeight: 500, lineHeight: "19px" }}>{c.trend}</b>
      <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, opacity: 0.7 }}>
        {[c.score, shortDate(c.date)].filter(Boolean).join(" · ")}
        {(c.channels ?? []).map((ch) => (
          <span key={ch} title={`Posted on ${ch}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}><ChannelMark c={ch} /><Check size={12} /></span>
        ))}
      </span>
      {big && <Player src={c.src} poster={c.poster} from={big} at={0} onClose={() => setBig(null)} />}
    </div>
  );
}
