"use client";
// SUBSCRIPTION: what the workspace has (its plan, its credits and its ledger, all read from the wallet call),
// the two ways to pay, and the three tiers. The checkouts are CREEM's and open in a new tab; this page then
// reads the wallet again until the payment shows. Tier names and prices are SAMPLE (lib/plans.ts).
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { api } from "@/lib/api";
import type { Wallet } from "@/lib/api";
import { SUBSCRIPTION, priceLine } from "@/lib/plans";
import { delta, isAutopilot, isTestStep, watch } from "../billing";
import { useWallet } from "../useWallet";
import s from "../shell.module.css";

type Checkout = { checkoutUrl: string; test: boolean };
const changed = () => window.dispatchEvent(new Event("wallet-changed"));
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function SubscriptionPage({ seed }: { seed: Wallet | null }) {
  const { wallet, read } = useWallet(seed);
  const [busy, setBusy] = useState<"credits" | "plan" | null>(null);
  const [error, setError] = useState("");
  const [test, setTest] = useState(false);
  const [step, setStep] = useState<"credits" | "plan" | null>(null); // sample mode's labelled TEST step, and what it stands for
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const active = isAutopilot(wallet?.plan);

  const pay = (what: "credits" | "plan", call: () => Promise<Checkout>) => {
    setBusy(what);
    setError("");
    call()
      .then(({ checkoutUrl, test }) => {
        setTest(test);
        if (isTestStep(checkoutUrl)) return setStep(what);
        window.open(checkoutUrl, "_blank", "noopener");
        stop.current?.();
        stop.current = watch(() => { read(); changed(); });
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not open the checkout."))
      .finally(() => setBusy(null));
  };

  return (
    <section className={s.sub} aria-label="Subscription">
      <header className={s.pageHead}>
        <h1>Subscription</h1>
        <span><img src="/brand/creem.svg" width={14} height={14} alt="" />{SUBSCRIPTION.billing}{test && <em className={s.testTag}>test mode</em>}</span>
        <p>One plan per brand. Kairos watches your market around the clock and makes a video when it is worth it.</p>
      </header>

      <div className={s.cur}>
        <div className={s.curMain}>
          <small>Current plan</small>
          <b>{wallet ? wallet.plan : "…"}</b>
          <span>{active ? "Autopilot included: Kairos posts without asking" : "You pay only for what you accept. A no costs nothing."}</span>
        </div>
        <div className={s.curCredits}>
          <small>Credits</small>
          <b>{wallet ? wallet.credits : "…"}</b>
        </div>
        <div className={s.curActs}>
          <button type="button" className={`${s.btn} ${s.btnInk}`} disabled={busy !== null} onClick={() => pay("credits", api.topUp)}>{busy === "credits" ? "Opening checkout" : "Buy credits"}</button>
          <button type="button" className={s.btn} data-inert="">Manage</button>
        </div>
      </div>
      {step === "credits" && (
        <div className={s.testStep} role="status">
          <span><b>TEST payment</b> · sample data, no money moves and CREEM is not called.</span>
          <button type="button" className={s.btn} onClick={() => void api.sampleCompleteTopUp().then(() => { setStep(null); read(); changed(); })}>Add the test credits</button>
          <button type="button" className={s.btn} data-quiet="" onClick={() => setStep(null)}>Cancel</button>
        </div>
      )}
      {/* The sample has no plan to switch on, so this step says so instead of pretending a subscription. */}
      {step === "plan" && (
        <div className={s.testStep} role="status">
          <span><b>TEST subscription</b> · sample data: CREEM is not called and no plan changes here. On the wired canvas this opens the Autopilot checkout.</span>
          <button type="button" className={s.btn} data-quiet="" onClick={() => setStep(null)}>Close</button>
        </div>
      )}
      {error && <p className={s.subError} role="alert">{error}</p>}

      <div className={s.tiers}>
        {SUBSCRIPTION.plans.map((p) => {
          const auto = p.id === SUBSCRIPTION.autopilot;
          const on = auto && active;
          return (
            <article key={p.id} className={s.tier} data-on={on || undefined}>
              <h3>{p.name}{on && <span className={s.tag}>Current</span>}</h3>
              <div className={s.price}>{SUBSCRIPTION.currency}{p.price} <span>/ {SUBSCRIPTION.per}</span></div>
              <p className={s.forWho}>{p.who}</p>
              <ul>{p.points.map((x) => <li key={x}><Check aria-hidden />{x}</li>)}</ul>
              {auto ? (
                on ? <button type="button" className={`${s.btn} ${s.btnInk}`} data-inert="">Your plan</button>
                  : <button type="button" className={`${s.btn} ${s.btnInk}`} disabled={busy !== null} onClick={() => pay("plan", api.subscribe)}>{busy === "plan" ? "Opening checkout" : p.act}</button>
              ) : (
                <button type="button" className={s.btn} data-inert="" aria-label={`${p.act} (${priceLine(p)})`}>{p.act}</button>
              )}
            </article>
          );
        })}
      </div>

      <div className={s.acts}>
        <h2>Recent activity</h2>
        {!wallet?.items.length && <p className={s.none}>No activity yet</p>}
        <ul>
          {(wallet?.items ?? []).slice(0, 6).map((i) => (
            <li key={i.id}>
              <span className={s.actWhat}>{i.title}</span>
              <span className={s.actWhen}>{Number.isNaN(Date.parse(i.at)) ? "" : day.format(new Date(i.at))}</span>
              <b data-kind={i.kind}>{delta(i)}</b>
            </li>
          ))}
        </ul>
      </div>

      <footer className={s.creem}>
        <span><img src="/brand/creem.svg" width={16} height={16} alt="" />{SUBSCRIPTION.billing} · cancel any time</span>
        <span>Prices excl. VAT</span>
      </footer>
    </section>
  );
}
