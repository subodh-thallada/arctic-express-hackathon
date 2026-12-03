"use client";
import { useState } from "react";
import { api, CHANNELS, REJECT_REASONS, THRESHOLD, type Company, type Drop, type Learning, type Proposal, type Trend, type Watch } from "@/lib/api";
import { stageWord } from "@/lib/stages";
import { hostOf } from "./layout";
import s from "./canvas.module.css";

export function CompanyCard({ c, never }: { c: Company; never: number }) {
  return (
    <>
      <span className={s.eyebrow}>Company</span>
      <h2 className={s.companyName}>{c.name}</h2>
      {c.sells && <p className={s.clamp2}>{c.sells}</p>}
      <p className={s.meta}>
        <span className="mono">{hostOf(c.url)}</span>
        {never > 0 && <> · {never} rule{never === 1 ? "" : "s"} it never breaks</>}
      </p>
    </>
  );
}

export function SourceCard({ w }: { w: Watch }) {
  return (
    <>
      <span className={s.glyph} aria-hidden>{w.label.slice(0, 1).toUpperCase()}</span>
      <span className={s.sourceText}>
        <span className={s.sourceLabel}>{w.label}</span>
        <span className={`mono ${s.sourceHost}`}>{w.kind === "site" ? hostOf(w.target) : w.kind}</span>
      </span>
    </>
  );
}

export function ScoreBar({ score }: { score: number }) {
  const cut = THRESHOLD.propose;
  return (
    <span className={s.score} aria-label={`Score ${score} of 100; ${cut} proposes`}>
      <span className={s.scoreTrack}>
        <span className={s.scoreFill} style={{ width: `${Math.min(score, cut)}%` }} />
        {score > cut && <span className={s.scoreOver} style={{ left: `${cut}%`, width: `${score - cut}%` }} />}
        <span className={s.scoreLine} style={{ left: `${cut}%` }} />
      </span>
      <span className={`mono ${s.scoreNum}`}>{score}</span>
    </span>
  );
}

export function TrendCard({ t }: { t: Trend }) {
  const word = t.status === "proposed" ? "Proposed" : t.status === "refused" ? "Not proposed" : "Watching";
  return (
    <>
      <span className={s.eyebrow}>
        {t.kind} · {word}
      </span>
      <h3 className={s.trendTitle}>{t.title}</h3>
      <ScoreBar score={t.score} />
      <p className={s.meta}>
        {t.sources.length} source{t.sources.length === 1 ? "" : "s"}
        {t.status === "refused" && t.reason ? ` · ${t.reason}` : ""}
        {t.reference && (
          <>
            {" · "}
            <a href={t.reference.url} target="_blank" rel="noreferrer" title="We remake the format; the footage is never reused.">
              reference
            </a>
          </>
        )}
      </p>
    </>
  );
}

export function PackCard({ p, onChanged }: { p: Proposal; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const channels = Object.keys(p.drafts) as (keyof Proposal["drafts"])[];
  const first = channels.map((c) => p.drafts[c]).find(Boolean);
  const video = channels.map((c) => p.drafts[c]?.video).find(Boolean);
  const run = (f: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    f()
      .then(() => {
        window.dispatchEvent(new Event("wallet-changed"));
        onChanged();
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setBusy(false));
  };
  const vstate = video?.state ?? (video?.url ? "ready" : "still");

  return (
    <>
      <span className={s.eyebrow}>
        Pack · {channels.map((c) => CHANNELS.find((x) => x.id === c)?.label ?? c).join(", ")}
      </span>
      <div className={s.frame} data-state={vstate}>
        {video?.url && vstate === "ready" ? (
          <video className={s.video} src={video.url} muted loop playsInline autoPlay aria-label={video.label} />
        ) : (
          <span className={s.frameLabel}>
            {vstate === "rendering" ? "Rendering the video" : video ? "Video starts after your yes" : "Text only"}
          </span>
        )}
        <span className={s.frameTag}>DRAFT</span>
      </div>
      {first && <p className={s.clamp3}>{first.text}</p>}
      {p.status === "draft" ? (
        rejecting ? (
          <div className={s.actions}>
            {REJECT_REASONS.map((r) => (
              <button key={r} type="button" className={s.darkSmall} disabled={busy} onClick={() => run(() => api.reject(p.id, r))}>
                {r}
              </button>
            ))}
          </div>
        ) : (
          <div className={s.actions}>
            <button type="button" className={s.lime} disabled={busy} onClick={() => run(() => api.accept(p.id))}>
              Accept · {p.priceCredits} credit{p.priceCredits === 1 ? "" : "s"}
            </button>
            <button type="button" className={s.dark} disabled={busy} onClick={() => setRejecting(true)}>
              Reject
            </button>
          </div>
        )
      ) : (
        <p className={s.meta}>{stageWord({ status: "proposed", score: p.score } as Trend, p)}</p>
      )}
      {error && <p className={s.error}>{error}</p>}
    </>
  );
}

export function LearnedCard({ l }: { l: Learning }) {
  return (
    <>
      <span className={s.eyebrow}>Learned · from {l.from === "seed" ? "setup" : `a ${l.from}`}</span>
      <p className={s.clamp1}>{l.text}</p>
    </>
  );
}

export function FileCard({ f }: { f: Drop }) {
  return (
    <>
      <span className={s.eyebrow}>File · added to what Kairos knows</span>
      <p className={s.clamp1}>
        <span className="mono">{f.name}</span>
        {f.changed ? ` · ${f.changed}` : ""}
      </p>
    </>
  );
}
