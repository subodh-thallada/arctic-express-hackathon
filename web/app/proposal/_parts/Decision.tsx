"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { notifyWallet } from "@/components/Shell";
import { api, CHANNELS, REJECT_REASONS, type Channel, type Proposal } from "@/lib/api";
import { plural, readError } from "./readError";
import s from "../[id]/proposal.module.css";

type Pending = "accept" | "reject" | "publish" | null;
type Props = { proposal: Proposal; channel: Channel | null; onChange: (p: Proposal) => void };

const labelOf = (c: Channel) => CHANNELS.find((x) => x.id === c)?.label ?? c;

function fileName(title: string, channel: Channel) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
  return `${slug || "post"}-${channel}.txt`;
}

export function Decision({ proposal, channel, onChange }: Props) {
  const [pending, setPending] = useState<Pending>(null);
  // A ref, not state: two clicks in one frame both see the old state.
  const busy = useRef(false);
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState<{ text: string; topUp: boolean } | null>(null);
  const [creditsLeft, setCreditsLeft] = useState<number | null>(null);
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  async function run(kind: Exclude<Pending, null>, fn: () => Promise<void>) {
    if (busy.current) return;
    busy.current = true;
    setPending(kind);
    setError(null);
    try {
      await fn();
    } catch (e) {
      const text = readError(e);
      setError({ text, topUp: kind === "accept" && /credit/i.test(text) });
    } finally {
      busy.current = false;
      setPending(null);
    }
  }

  const accept = () =>
    run("accept", async () => {
      const { proposal: p, wallet } = await api.accept(proposal.id);
      setCreditsLeft(wallet.credits);
      onChange(p);
      notifyWallet();
    });

  const reject = (reason: string) =>
    run("reject", async () => {
      onChange(await api.reject(proposal.id, reason));
      // No credits move, but the ledger gains a row; the nav re-reads the wallet.
      notifyWallet();
    });

  const publish = () =>
    channel && run("publish", async () => onChange(await api.publish(proposal.id, channel)));

  const text = channel ? proposal.drafts[channel]?.text ?? "" : "";

  const download = () => {
    if (!channel) return;
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName(proposal.title, channel);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  };

  const errorBox = error && (
    <p className="error" role="alert">
      {error.text}
      {error.topUp && <Link href="/plan" className={s.errorLink}>Top up</Link>}
    </p>
  );

  if (proposal.status === "rejected") {
    return (
      <section className={`glass ${s.panel} fade-up`} aria-label="Decision">
        <p className="eyebrow">Decision</p>
        <p className={s.outcome}>Rejected: {proposal.rejectReason ?? "no reason given"}. No credits used.</p>
        <p className={s.note}>The agents keep watching. The next one shows up on Live.</p>
        <Link href="/live" className="btn btn-quiet">Back to Live</Link>
      </section>
    );
  }

  if (proposal.status === "accepted" || proposal.status === "published") {
    const posted = proposal.published ?? [];
    const onThis = channel ? posted.some((x) => x.channel === channel) : false;
    return (
      <section className={`glass ${s.panel} fade-up`} aria-label="Decision">
        <p className="eyebrow">Decision</p>
        <p className={s.outcome}>
          <span className={s.check} aria-hidden>✓</span>
          Accepted · {plural(proposal.priceCredits, "credit")} used
        </p>
        {creditsLeft !== null && <p className="muted">{plural(creditsLeft, "credit")} left.</p>}

        {channel && (
          <div className={s.actions}>
            <button className="btn btn-primary btn-big" onClick={publish} disabled={pending !== null || onThis}>
              {pending === "publish" ? "Publishing…" : onThis ? `Published to ${labelOf(channel)}` : `Publish to ${labelOf(channel)}`}
            </button>
            <button className="btn btn-quiet" onClick={copy}>
              {copied === "ok" ? "Copied" : "Copy text"}
            </button>
            <button className="btn btn-quiet" onClick={download}>Download text</button>
          </div>
        )}
        {copied === "fail" && <p className="faint" style={{ fontSize: "0.85rem" }}>Copy did not work here. Select the text and copy it.</p>}

        {posted.length > 0 && (
          <ul className={s.posted} aria-live="polite">
            {posted.map((x) => (
              <li key={x.channel}>
                {x.link ? (
                  <a href={x.link} target="_blank" rel="noopener">Published on {labelOf(x.channel)}: open the post ↗</a>
                ) : (
                  <><span className="mono">{labelOf(x.channel)}</span> · Published (SAMPLE): copy the text and post it</>
                )}
              </li>
            ))}
          </ul>
        )}
        {errorBox}
      </section>
    );
  }

  return (
    <section className={`glass ${s.panel} fade-up`} aria-label="Decision">
      <p className="eyebrow">Price</p>
      <p className={s.price}>
        <span className={s.priceNum}>{proposal.priceCredits}</span>
        <span className="muted">{proposal.priceCredits === 1 ? "credit" : "credits"}</span>
      </p>
      <p className={s.note}>You pay only if you accept. Rejecting is free.</p>

      <div className={s.actions}>
        <button className="btn btn-primary btn-big" onClick={accept} disabled={pending !== null}>
          {pending === "accept" ? "Accepting…" : "Accept"}
        </button>
        {!choosing ? (
          <button className="btn btn-quiet btn-big" onClick={() => setChoosing(true)} disabled={pending !== null}>
            Reject
          </button>
        ) : (
          <div className={`${s.reasons} fade-up`} role="group" aria-label="Why reject it?">
            <p className="eyebrow" style={{ marginTop: 6 }}>Why not?</p>
            {REJECT_REASONS.map((r) => (
              <button key={r} className="btn btn-quiet" onClick={() => reject(r)} disabled={pending !== null}>
                {r}
              </button>
            ))}
            <button className="btn btn-small btn-quiet" style={{ justifySelf: "start", width: "auto" }} onClick={() => setChoosing(false)} disabled={pending !== null}>
              Keep it
            </button>
          </div>
        )}
      </div>
      {errorBox}
    </section>
  );
}
