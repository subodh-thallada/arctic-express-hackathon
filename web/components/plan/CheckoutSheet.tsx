"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "@/lib/api";
import s from "./plan.module.css";

type Phase = "idle" | "paying" | "done" | "error";

// Sample mode only: stands in for the CREEM test checkout page and its webhook (lib/sample.ts).
export function CheckoutSheet({ open, onClose, onPaid }: { open: boolean; onClose: () => void; onPaid: () => void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [err, setErr] = useState("");
  const payRef = useRef<HTMLButtonElement>(null);
  const backTo = useRef<Element | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const busy = phase === "paying" || phase === "done";
  const close = () => { if (!busy) onClose(); };

  useEffect(() => {
    if (!open) return;
    setPhase("idle");
    setErr("");
    backTo.current = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    payRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      if (closeTimer.current) clearTimeout(closeTimer.current);
      (backTo.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    // Capture and stop: the sheet can open over the pack panel, whose own Escape would close the pack too.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      close();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  async function pay() {
    setPhase("paying");
    setErr("");
    try {
      await api.sampleCompleteTopUp();
      setPhase("done");
      onPaid();
      closeTimer.current = setTimeout(onClose, 1600);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The test payment did not go through.");
      setPhase("error");
    }
  }

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className={s.backdrop} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className={`glass ${s.sheet}`} role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        <div className={s.sheetHead}>
          <h2 id="checkout-title" className={s.sheetTitle}>CREEM checkout</h2>
          <span className="badge badge-accent">Test</span>
          <button className={`btn btn-small btn-quiet ${s.sheetX}`} onClick={close} disabled={busy} aria-label="Close">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </button>
        </div>

        {phase === "done" ? (
          <div className={s.sheetDone} role="status">
            <span className={s.tickBig} aria-hidden>
              <svg width="18" height="18" viewBox="0 0 18 18"><path d="M4 9.5l3.2 3L14 5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <p>Payment confirmed by webhook. Credits added.</p>
          </div>
        ) : (
          <>
            <p className="muted">
              Test mode: no real money moves. Card <span className="mono">4111 1111 1111 1111</span>.
            </p>
            {phase === "error" && <p className="error">{err}</p>}
            <div className={s.sheetActions}>
              <button ref={payRef} className="btn btn-primary btn-big" onClick={pay} disabled={phase === "paying"}>
                {phase === "paying" ? (<><span className={`spinner ${s.spinOnAccent}`} aria-hidden /> Paying</>) : "Pay with test card"}
              </button>
              <button className="btn btn-quiet" onClick={close} disabled={phase === "paying"}>Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
