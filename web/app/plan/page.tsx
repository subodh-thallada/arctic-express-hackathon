"use client";
import { useCallback, useEffect, useState } from "react";
import { api, isSample, type Mode, type Wallet } from "@/lib/api";
import { notifyWallet } from "@/components/Shell";
import { CheckoutSheet } from "./_parts/CheckoutSheet";
import { History } from "./_parts/History";
import { ModeCard } from "./_parts/ModeCard";
import { spentToday } from "./_parts/ledger";
import s from "./plan.module.css";

export default function PlanPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [error, setError] = useState("");
  const [returned, setReturned] = useState(false);
  const [topping, setTopping] = useState(false);
  const [topErr, setTopErr] = useState("");
  const [sheet, setSheet] = useState(false);

  const load = useCallback(() => {
    setError("");
    Promise.all([api.getWallet(), api.getMode()])
      .then(([w, m]) => { setWallet(w); setMode(m); })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not load your plan."));
  }, []);

  const reloadWallet = useCallback(() => {
    api.getWallet().then(setWallet).catch(() => { /* the numbers on screen stay; the next load retries */ });
  }, []);

  useEffect(() => {
    load();
    // Read here, not with useSearchParams, so the page needs no Suspense boundary.
    const q = new URLSearchParams(window.location.search);
    if (q.get("checkout") === "done") {
      setReturned(true);
      notifyWallet();
      q.delete("checkout");
      const rest = q.toString();
      window.history.replaceState(null, "", window.location.pathname + (rest ? `?${rest}` : ""));
    }
  }, [load]);

  async function topUp() {
    setTopping(true);
    setTopErr("");
    try {
      const { checkoutUrl, test } = await api.topUp();
      if (test && checkoutUrl.startsWith("#")) {
        setSheet(true);
        setTopping(false);
      } else {
        window.location.href = checkoutUrl;
      }
    } catch (e) {
      setTopErr(e instanceof Error ? e.message : "Could not open checkout.");
      setTopping(false);
    }
  }

  const loading = !wallet || !mode;

  return (
    <div className={`page ${s.page}`}>
      <header className={`fade-up ${s.head}`}>
        <div>
          <p className="eyebrow">Plan and mode</p>
          <h1>Your credits, and how much runs without you.</h1>
        </div>
        {isSample && <span className="badge badge-accent">Sample</span>}
      </header>

      {returned && (
        <div className={`fade-up ${s.banner}`} role="status">
          <span className={s.tick} aria-hidden>
            <svg width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 6.4l2.2 2.1L9.6 3.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <span>Checkout finished. Your credits are up to date below.</span>
          <button className="btn btn-small btn-quiet" onClick={() => setReturned(false)}>Dismiss</button>
        </div>
      )}

      {error ? (
        <div className={`fade-up ${s.errorBox}`}>
          <p className="error">Could not load your plan. {error}</p>
          <button className="btn btn-quiet" onClick={load}>Try again</button>
        </div>
      ) : loading ? (
        <Skeletons />
      ) : (
        <div className={s.grid}>
          <div className={s.col}>
            <section className={`glass fade-up ${s.card} ${s.credits}`} aria-labelledby="plan-title">
              <p className="eyebrow">Plan</p>
              <h2 id="plan-title">{wallet.plan}</h2>
              <div className={s.balance}>
                <span className={`mono ${s.bigNum}`}>{wallet.credits}</span>
                <span className="muted">credits left</span>
              </div>
              <p className="muted">You pay only for what you accept. Rejected pieces cost nothing.</p>
              {topErr && <p className="error">{topErr}</p>}
              <div>
                <button className="btn btn-primary btn-big" onClick={topUp} disabled={topping}>
                  {topping ? (<><span className={`spinner ${s.spinOnAccent}`} aria-hidden /> Opening checkout</>) : "Top up"}
                </button>
              </div>
            </section>
            <div className="fade-up" style={{ animationDelay: "60ms" }}>
              <History items={wallet.items} />
            </div>
          </div>
          <div className={`fade-up ${s.col}`} style={{ animationDelay: "120ms" }}>
            <ModeCard initial={mode} spentToday={spentToday(wallet.items)} />
          </div>
        </div>
      )}

      <CheckoutSheet
        open={sheet}
        onClose={() => setSheet(false)}
        onPaid={() => { notifyWallet(); reloadWallet(); }}
      />
    </div>
  );
}

function Skeletons() {
  return (
    <div className={s.grid} aria-busy="true" aria-label="Loading your plan">
      <div className={s.col}>
        <div className={`glass ${s.card} ${s.credits}`}>
          <div className="skeleton" style={{ width: 60, height: 12 }} />
          <div className="skeleton" style={{ width: 180, height: 28 }} />
          <div className="skeleton" style={{ width: 140, height: 64 }} />
          <div className="skeleton" style={{ width: "80%", height: 14 }} />
          <div className="skeleton" style={{ width: 120, height: 56, borderRadius: 14 }} />
        </div>
        <div className={`glass ${s.card}`}>
          <div className="skeleton" style={{ width: 80, height: 12 }} />
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton" style={{ height: 44 }} />
          ))}
        </div>
      </div>
      <div className={s.col}>
        <div className={`glass ${s.card}`}>
          <div className="skeleton" style={{ width: 60, height: 12 }} />
          <div className="skeleton" style={{ height: 64, borderRadius: 14 }} />
          <div className="skeleton" style={{ width: "70%", height: 14 }} />
        </div>
      </div>
    </div>
  );
}
