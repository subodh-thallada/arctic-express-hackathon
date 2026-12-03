"use client";
import { useCallback, useEffect, useState } from "react";
import { api, type Channel, type Proposal, type Trend, type Wallet } from "@/lib/api";
import { Decision } from "./Decision";
import { DraftPanel, tabsFor } from "./DraftPanel";
import { readError } from "./readError";
import { WhyNow } from "./WhyNow";
import s from "./proposal.module.css";

type Load =
  | { kind: "loading" }
  | { kind: "empty" }
  | { kind: "error"; message: string }
  | { kind: "ready"; proposal: Proposal; trendTitle: string };

const EYEBROW: Record<Proposal["status"], string> = {
  draft: "Ready for you",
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

const rendering = (p: Proposal) => Object.values(p.drafts).some((d) => d?.video?.state === "rendering");

function Skeleton() {
  const bar = (h: number, w = "100%", r = 4) => <span className="skeleton" style={{ display: "block", height: h, width: w, borderRadius: r }} />;
  return (
    <div className={s.body} aria-busy="true" aria-label="Loading the pack">
      <div className={s.why}>
        {bar(22, "80%")}
        {bar(14, "60%")}
        {bar(6, "100%", 999)}
        {bar(14, "70%")}
      </div>
      <div className={s.draft}>
        <div className={s.tabs}>{[72, 32, 44].map((w) => <span key={w} className="skeleton" style={{ height: 28, width: w, borderRadius: 8 }} />)}</div>
        <div className={s.box} style={{ display: "grid", gap: 8 }}>{bar(14)}{bar(14, "92%")}{bar(14, "70%")}</div>
      </div>
    </div>
  );
}

export function ProposalView({ id, onClose }: { id: string; onClose?: () => void }) {
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  const [channel, setChannel] = useState<Channel | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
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
        setChannel(tabsFor(p)[0]?.id ?? null);
        setLoad({ kind: "ready", proposal: p, trendTitle });
      } catch (e) {
        if (live) setLoad({ kind: "error", message: readError(e) });
      }
    })();
    return () => {
      live = false;
    };
  }, [id, attempt]);

  const update = useCallback((p: Proposal) => setLoad((l) => (l.kind === "ready" && l.proposal.id === p.id ? { ...l, proposal: p } : l)), []);
  const proposalId = load.kind === "ready" ? load.proposal.id : null;

  // The price sits beside the balance before the click, so the balance has to be read up front.
  // Autopilot and the rail both announce credit moves with this event; the record may have moved too.
  useEffect(() => {
    const read = () => {
      api.getWallet().then(setWallet).catch(() => { /* the footer leaves the balance out */ });
      if (proposalId) api.getProposal(proposalId).then(update).catch(() => { /* keep what is on screen */ });
    };
    read();
    window.addEventListener("wallet-changed", read);
    return () => window.removeEventListener("wallet-changed", read);
  }, [proposalId, update]);

  // The clip is made after the yes; nothing pushes the finish to this panel, so it asks.
  const isRendering = load.kind === "ready" && rendering(load.proposal);
  useEffect(() => {
    if (!isRendering || !proposalId) return;
    const t = setInterval(() => {
      api.getProposal(proposalId).then(update).catch(() => { /* next tick tries again */ });
    }, 1500);
    return () => clearInterval(t);
  }, [isRendering, proposalId, update]);

  const eyebrow = load.kind === "ready" ? EYEBROW[load.proposal.status] : "Pack";

  return (
    <div className={s.view}>
      <header className={s.head}>
        <p className="eyebrow" key={eyebrow}>{eyebrow}</p>
        {onClose && (
          <div className={s.headRight}>
            <kbd aria-hidden>Esc</kbd>
            <button className={`btn btn-quiet btn-small ${s.x}`} onClick={onClose} aria-label="Close the pack">
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
            </button>
          </div>
        )}
      </header>

      {load.kind === "loading" && <Skeleton />}

      {load.kind === "empty" && (
        <div className={s.body}>
          <div className={`state ${s.compactState}`}>
            <p>Nothing to approve yet. The agents are watching; the pack shows up in the list the moment it is ready.</p>
            {onClose && <button className="btn" onClick={onClose}>Back to the list</button>}
          </div>
        </div>
      )}

      {load.kind === "error" && (
        <div className={s.body}>
          <p className={s.errTitle}>{id === "latest" ? "Could not load your packs." : "Could not open this pack."}</p>
          <p className="error" role="alert">{load.message}</p>
          <div className={s.actions}>
            <button className="btn" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
            {onClose && <button className="btn btn-quiet" onClick={onClose}>Back to the list</button>}
          </div>
        </div>
      )}

      {load.kind === "ready" && (
        <>
          <div className={`${s.body} fade-up`}>
            <WhyNow proposal={load.proposal} trendTitle={load.trendTitle} />
            <DraftPanel
              proposal={load.proposal}
              channel={channel}
              onChannel={setChannel}
              onSaved={update}
              trendTitle={load.trendTitle}
            />
          </div>
          <Decision
            proposal={load.proposal}
            channel={channel}
            wallet={wallet}
            onChange={update}
            onWallet={setWallet}
            onClose={onClose}
          />
        </>
      )}
    </div>
  );
}
