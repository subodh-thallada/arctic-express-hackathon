"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, isSample, type ActivityEvent, type Company, type Drop, type Learning, type Mode, type Proposal, type Trend, type Wallet, type Watch } from "@/lib/api";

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
};

// One read of everything the canvas draws; the live stream only says "something changed", and a
// fresh read keeps the canvas equal to the backend instead of patching it piece by piece.
async function readAll(): Promise<CanvasData | null> {
  let company = await api.getCompany();
  if (!company && isSample) {
    await api.selectWorkspace("fieldnote"); // the neutral sample company, so the canvas is never empty
    company = await api.getCompany();
  }
  if (!company) return null;
  const [watches, trends, learnings, drops, activity, wallet, mode] = await Promise.all([
    api.getWatches(),
    api.getTrends(),
    api.getLearnings(),
    api.getDrops().catch(() => [] as Drop[]),
    api.getActivity().catch(() => [] as ActivityEvent[]),
    api.getWallet().catch(() => null),
    api.getMode().catch(() => null),
  ]);
  const ids = trends.map((t) => t.proposalId).filter((x): x is string => !!x);
  const proposals = (await Promise.all(ids.map((id) => api.getProposal(id).catch(() => null)))).filter((p): p is Proposal => !!p);
  return { company, watches, trends, proposals, learnings, drops, activity, wallet, mode };
}

export function useCanvasData() {
  const [data, setData] = useState<CanvasData | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "down">("loading");
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reload = useCallback(() => {
    readAll()
      .then((d) => {
        setData(d);
        setState(d ? "ready" : "empty");
        setError(null);
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : String(e));
        setState("down");
      });
  }, []);

  useEffect(() => {
    reload();
    const soon = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(reload, 120);
    };
    const stop = api.live((m) => {
      // Agent events move the avatars at once; the rest of the picture follows on the next read.
      if (m.type === "activity") setData((d) => (d ? { ...d, activity: [...d.activity, m.event].slice(-160) } : d));
      soon();
    });
    window.addEventListener("wallet-changed", soon);
    window.addEventListener("workspace-changed", soon);
    return () => {
      stop();
      if (timer.current) clearTimeout(timer.current);
      window.removeEventListener("wallet-changed", soon);
      window.removeEventListener("workspace-changed", soon);
    };
  }, [reload]);

  return { data, state, error, reload };
}
