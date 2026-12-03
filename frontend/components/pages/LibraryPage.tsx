"use client";
// LIBRARY, a page of the side panel (168): every clip Past holds, as upright cards. Each plays silently under
// the pointer and opens large with sound on a click; under it, the trend that caused it, its score when the run
// judged it, the day, and where it was posted. Same data as the canvas.
import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { ChannelMark, Player } from "@/components/canvas/Canvas";
import type { CanvasData } from "@/components/canvas/useCanvasData";
import { shortDate, type LibraryClip } from "@/lib/library";
import { libraryClips } from "./library";
import l from "./library.module.css";

const TABS = ["All", "This run"] as const;

export function LibraryPage({ data }: { data: CanvasData | null }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const all = libraryClips(data?.proposals ?? [], data?.activity ?? []);
  // "This run" is what Kairos posted since the website went in: the clips that carry a channel.
  const clips = tab === "All" ? all : all.filter((c) => c.channels?.length);
  return (
    <section aria-label="Library" className={l.page}>
      <header className={l.head}>
        <h1 className={l.title}>Library<span className={l.count}>{all.length} {all.length === 1 ? "video" : "videos"}</span></h1>
        <nav role="tablist" aria-label="Library views" className={l.tabs}>
          {TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={t === tab} onClick={() => setTab(t)}>{t}</button>)}
        </nav>
      </header>
      {!clips.length && <p className={l.empty}>Nothing posted in this run yet. A video joins here once it is approved.</p>}
      <div className={l.grid}>
        {clips.map((c) => <Clip key={c.id} c={c} />)}
      </div>
    </section>
  );
}

function Clip({ c }: { c: LibraryClip }) {
  const [big, setBig] = useState<DOMRect | null>(null);
  const clip = useRef<HTMLVideoElement>(null);
  return (
    <div className={l.clip}>
      <button
        type="button"
        className={l.art}
        aria-label={`Play ${c.trend}`}
        onMouseEnter={() => void clip.current?.play().catch(() => {})}
        onMouseLeave={() => { const v = clip.current; if (v) { v.pause(); v.currentTime = 0; } }}
        onClick={(e) => { clip.current?.pause(); setBig((clip.current ?? e.currentTarget).getBoundingClientRect()); }}
      >
        <video ref={clip} src={c.src} poster={c.poster} muted loop playsInline preload="none" />
        <span className={l.play} aria-hidden><Play /></span>
      </button>
      <span className={l.name} title={c.trend}>{c.trend}</span>
      <span className={l.meta}>
        {[c.score !== undefined && `Trend score ${c.score}`, shortDate(c.date)].filter(Boolean).join(" · ")}
        {!!c.channels?.length && <span className={l.marks}>{c.channels.map((ch) => <span key={ch} title={`Posted on ${ch}`}><ChannelMark c={ch} /></span>)}</span>}
      </span>
      {big && <Player src={c.src} poster={c.poster} from={big} at={0} onClose={() => setBig(null)} />}
    </div>
  );
}
