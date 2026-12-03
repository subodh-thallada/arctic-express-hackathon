"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, type ActivityEvent, type Company, type Drop, type Knowledge, type Learning, type Mode, type Proposal, type Trend, type Wallet, type Watch } from "@/lib/api";

export type CanvasData = {
  company: Company;
  watches: Watch[];
  trends: Trend[];
  proposals: Proposal[];
  learnings: Learning[];
  drops: Drop[];
  activity: ActivityEvent[];
  wallet: Wallet | null;
  mode: Mode | null;
  knowledge: Knowledge[];
};

// One read of everything the canvas draws; the live stream only says "something changed", and a
// fresh read keeps the canvas equal to the backend instead of patching it piece by piece.
async function readAll(): Promise<CanvasData | null> {
  const company = await api.getCompany();
  if (!company) return null; // the demo starts from an empty website box
  const [watches, trends, learnings, drops, activity, wallet, mode, knowledge] = await Promise.all([
    api.getWatches(),
    api.getTrends(),
    api.getLearnings(),
    api.getDrops().catch(() => [] as Drop[]),
    api.getActivity().catch(() => [] as ActivityEvent[]),
    api.getWallet().catch(() => null),
    api.getMode().catch(() => null),
    api.getKnowledge().catch(() => [] as Knowledge[]),
  ]);
  const ids = trends.map((t) => t.proposalId).filter((x): x is string => !!x);
  const proposals = (await Promise.all(ids.map((id) => api.getProposal(id).catch(() => null)))).filter((p): p is Proposal => !!p);
  return { company, watches, trends, proposals, learnings, drops, activity, wallet, mode, knowledge };
}

// Fired once per new pack that waits for a yes. Nothing listens yet; a notch can, later.
export const PROPOSAL_READY = "kairos:proposal-ready";

export function useCanvasData() {
  const [data, setData] = useState<CanvasData | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "down">("loading");
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seen = useRef<Set<string> | null>(null);
  const stopLive = useRef<(() => void) | null>(null);

  const reload = useCallback(() => {
    readAll()
      .then((d) => {
        const drafts = d?.proposals.filter((p) => p.status === "draft") ?? [];
        if (seen.current)
          for (const p of drafts) if (!seen.current.has(p.id)) window.dispatchEvent(new CustomEvent(PROPOSAL_READY, { detail: p }));
        seen.current = new Set(drafts.map((p) => p.id));
        setData(d);
        setState(d ? "ready" : "empty");
        setError(null);
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : String(e));
        setState("down");
      });
  }, []);

  const listen = useCallback(() => {
    stopLive.current?.();
    stopLive.current = api.live((m) => {
      // Agent events light the cards at once; the rest of the picture follows on the next read.
      if (m.type === "activity") setData((d) => (d ? { ...d, activity: [...d.activity, m.event].slice(-160) } : d));
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(reload, 120);
    });
  }, [reload]);

  useEffect(() => {
    reload();
    listen();
    const soon = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(reload, 120);
    };
    window.addEventListener("wallet-changed", soon);
    return () => {
      stopLive.current?.();
      if (timer.current) clearTimeout(timer.current);
      window.removeEventListener("wallet-changed", soon);
    };
  }, [reload, listen]);

  // Replay: the backend (or the sample) starts the stored day again, and the stream is reopened.
  const replay = useCallback(async () => {
    stopLive.current?.();
    await api.replay();
    seen.current = null;
    reload();
    listen();
  }, [reload, listen]);

  // A new company: read it again and open the stream for it.
  const relisten = useCallback(() => {
    seen.current = null;
    reload();
    listen();
  }, [reload, listen]);

  return { data, state, error, reload, replay, relisten };
}
