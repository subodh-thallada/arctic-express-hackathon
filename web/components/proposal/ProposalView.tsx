"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, CHANNELS, type Channel, type Proposal, type Trend } from "@/lib/api";
import { Decision } from "./Decision";
import { DraftPanel } from "./DraftPanel";
import { readError } from "./readError";
import { WhyNow } from "./WhyNow";
import s from "./proposal.module.css";

type Load =
  | { kind: "loading" }
  | { kind: "empty" }
  | { kind: "error"; message: string }
  | { kind: "ready"; proposal: Proposal; trendTitle: string };

const STATUS_LABEL: Record<Proposal["status"], string> = {
  draft: "Waiting for your yes",
  accepted: "Accepted",
  rejected: "Rejected",
  published: "Published",
  taken_down: "Taken down",
};

// api.ts has no proposal list, so the trends that carry a proposal stand in for one.
async function findLatest(trends: Trend[]): Promise<Proposal | null> {
  const ids = [
    ...new Set(
      trends
        .filter((t) => t.proposalId)
        .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
        .map((t) => t.proposalId as string),
    ),
  ];
  const got = await Promise.allSettled(ids.map((id) => api.getProposal(id)));
  const found = got.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  return found.find((p) => p.status === "draft") ?? found[0] ?? null;
}

const firstChannel = (p: Proposal): Channel | null => CHANNELS.find((c) => p.drafts[c.id])?.id ?? null;

function Skeleton() {
  const bar = (h: number, w = "100%") => <span className={`skeleton ${s.sk}`} style={{ height: h, width: w }} />;
  return (
    <div className={s.grid} aria-busy="true" aria-label="Loading the proposal">
      <div className={`glass ${s.panel}`}>
        {bar(12, "40%")}
        {bar(26, "90%")}
        {bar(56, "45%")}
        {bar(6)}
        {bar(44)}
        {bar(44)}
      </div>
      <div className={s.col}>
        <div className={s.tabs}>{[72, 110, 40, 74, 60].map((w) => <span key={w} className={`skeleton ${s.sk}`} style={{ height: 28, width: w, borderRadius: 999 }} />)}</div>
        <div className={s.preview}>
          <div className={s.postHead}>
            <span className="skeleton" style={{ width: 40, height: 40, borderRadius: "50%" }} />
            {bar(14, "40%")}
          </div>
          <div style={{ display: "grid", gap: 10 }}>{bar(14)}{bar(14, "92%")}{bar(14, "70%")}{bar(14, "84%")}</div>
        </div>
      </div>
      <div className={`glass ${s.panel}`}>
        {bar(12, "30%")}
        {bar(56, "40%")}
        {bar(14, "90%")}
        {bar(56)}
        {bar(56)}
      </div>
    </div>
  );
}

export function ProposalView({ id, onClose }: { id: string; onClose?: () => void }) {
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  const [channel, setChannel] = useState<Channel | null>(null);
  const [company, setCompany] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setLoad({ kind: "loading" });
    (async () => {
      try {
        let p: Proposal | null;
        let trends: Trend[];
        if (id === "latest") {
          trends = await api.getTrends();
          p = await findLatest(trends);
        } else {
          // The trend only supplies the title here; the proposal still shows without it.
          [p, trends] = await Promise.all([api.getProposal(id), api.getTrends().catch(() => [] as Trend[])]);
        }
        if (!live) return;
        if (!p) return setLoad({ kind: "empty" });
        const trendTitle = trends.find((t) => t.id === p.trendId)?.title ?? p.title;
        setChannel(firstChannel(p));
        setLoad({ kind: "ready", proposal: p, trendTitle });
      } catch (e) {
        if (live) setLoad({ kind: "error", message: readError(e) });
      }
    })();
    return () => {
      live = false;
    };
  }, [id, attempt]);

  useEffect(() => {
    api.getCompany().then((c) => setCompany(c?.name ?? null)).catch(() => setCompany(null));
  }, []);

  const update = (p: Proposal) => setLoad((l) => (l.kind === "ready" ? { ...l, proposal: p } : l));

  return (
    <div className={s.view}>
      <div className={s.head}>
        <div className={s.headLeft}>
          <p className="eyebrow">Proposal</p>
          {load.kind === "ready" && (
            <span className={`chip${load.proposal.status === "draft" ? " is-live" : ""}`}>
              {load.proposal.status === "draft" && <span className="dot is-live" />}
              {STATUS_LABEL[load.proposal.status]}
            </span>
          )}
        </div>
        {onClose && <button className="btn btn-quiet btn-small" onClick={onClose} aria-label="Close the pack">Close ✕</button>}
      </div>

      {load.kind === "loading" && <Skeleton />}

      {load.kind === "empty" && (
        <div className={`glass ${s.panel} fade-up`} style={{ maxWidth: 560, margin: "48px auto 0" }}>
          <div className="state">
            <p>Nothing to approve yet. The agents are watching — you&apos;ll see it on Live the moment something is ready.</p>
            <Link href="/" className="btn btn-primary">Go to Live</Link>
          </div>
        </div>
      )}

      {load.kind === "error" && (
        <div className={`glass ${s.panel} fade-up`} style={{ maxWidth: 560, margin: "48px auto 0" }}>
          <h2 className={s.title}>{id === "latest" ? "We could not load your proposals." : "We could not open this proposal."}</h2>
          <p className="error" role="alert">{load.message}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-quiet" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
            <Link href="/" className="btn btn-primary">Go to Live</Link>
          </div>
        </div>
      )}

      {load.kind === "ready" && (
        <div className={s.grid}>
          <WhyNow proposal={load.proposal} trendTitle={load.trendTitle} />
          <DraftPanel
            proposal={load.proposal}
            channel={channel}
            onChannel={setChannel}
            onSaved={update}
            trendTitle={load.trendTitle}
            companyName={company}
          />
          <div className={s.sticky}>
            <Decision proposal={load.proposal} channel={channel} onChange={update} />
          </div>
        </div>
      )}
    </div>
  );
}
