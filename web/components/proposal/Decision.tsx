"use client";
import { useEffect, useRef, useState } from "react";
import { CheckoutSheet } from "@/components/plan/CheckoutSheet";
import { notifyWallet } from "@/components/Shell";
import { api, REJECT_REASONS, type Channel, type Proposal, type Wallet, type Charge } from "@/lib/api";
import { channelLabel } from "./DraftPanel";
import { plural, readError } from "./readError";
import s from "./proposal.module.css";

type Pending = "accept" | "reject" | "publish" | "topup" | "takedown" | "balance" | null;
type Props = {
  proposal: Proposal;
  channel: Channel | null;
  wallet: Wallet | null;
  onChange: (p: Proposal) => void;
  onWallet: (w: Wallet) => void;
  onClose?: () => void;
};

function fileName(title: string, channel: Channel) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
  return `${slug || "post"}-${channel}.txt`;
}

const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

export function Decision({ proposal, channel, wallet, onChange, onWallet, onClose }: Props) {
  const [pending, setPending] = useState<Pending>(null);
  // A ref, not state: two clicks in one frame both see the old state.
  const busy = useRef(false);
  const [choosing, setChoosing] = useState(false);
  const [short, setShort] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [external, setExternal] = useState(false);
  const [confirmTake, setConfirmTake] = useState(false);
  const [delta, setDelta] = useState<number | null>(null);
  // Only a real backend returns a charge; sample mode has none, so no transaction is ever invented.
  const [charge, setCharge] = useState<Charge | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);

  const price = proposal.priceCredits;
  const credits = wallet?.credits ?? null;
  const lacking = proposal.status === "draft" && (short || (credits !== null && credits < price));

  useEffect(() => {
    if (delta === null) return;
    const t = setTimeout(() => setDelta(null), 2000);
    return () => clearTimeout(t);
  }, [delta]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  // A new record starts with a clean footer; the open one keeps its in-progress choice.
  useEffect(() => {
    setChoosing(false);
    setShort(false);
    setExternal(false);
    setConfirmTake(false);
    setError(null);
  }, [proposal.id]);

  async function run(kind: Exclude<Pending, null>, fn: () => Promise<void>) {
    if (busy.current) return;
    busy.current = true;
    setPending(kind);
    setError(null);
    let topUpNext = false;
    try {
      await fn();
    } catch (e) {
      const text = readError(e);
      // The balance on screen was stale: the server is the one that knows, so go straight to top-up.
      if (kind === "accept" && /credit/i.test(text)) {
        setShort(true);
        api.getWallet().then(onWallet).catch(() => { /* the footer already says what to do */ });
        topUpNext = true;
      } else {
        setError(text);
      }
    } finally {
      busy.current = false;
      setPending(null);
    }
    if (topUpNext) void openTopUp();
  }

  const openTopUp = () =>
    run("topup", async () => {
      const { checkoutUrl, test } = await api.topUp();
      if (test && checkoutUrl.startsWith("#")) {
        setSheet(true);
      } else {
        // A new tab keeps this record open, so Accept is right here once the payment lands.
        window.open(checkoutUrl, "_blank", "noopener");
        setExternal(true);
      }
    });

  const accept = () => {
    if (credits !== null && credits < price) {
      setShort(true);
      void openTopUp();
      return;
    }
    void run("accept", async () => {
      const r = await api.accept(proposal.id);
      const { proposal: p, wallet: w } = r;
      setCharge(("charge" in r ? (r.charge as Charge | undefined) : undefined) ?? null);
      onChange(p);
      onWallet(w);
      setDelta(price);
      notifyWallet();
    });
  };

  const reject = (reason: string) =>
    run("reject", async () => {
      onChange(await api.reject(proposal.id, reason));
      setChoosing(false);
      // No credits move, but the ledger gains a row; the rail re-reads the wallet.
      notifyWallet();
    });

  const publish = () => channel && run("publish", async () => onChange(await api.publish(proposal.id, channel)));

  const takeDown = () =>
    run("takedown", async () => {
      onChange(await api.takeDown(proposal.id));
      setConfirmTake(false);
      notifyWallet();
    });

  const paid = () => {
    notifyWallet();
    api.getWallet().then((w) => { onWallet(w); if (w.credits >= price) setShort(false); }).catch(() => setShort(false));
  };

  const checkBalance = () =>
    run("balance", async () => {
      const w = await api.getWallet();
      onWallet(w);
      notifyWallet();
      if (w.credits >= price) {
        setShort(false);
        setExternal(false);
      } else {
        setError(`No new credits yet: you have ${w.credits}. Finish the checkout tab, then check again.`);
      }
    });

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

  const posted = proposal.published ?? [];
  const postedList = posted.length > 0 && (
    <ul className={s.posted} aria-live="polite">
      {posted.map((x) => (
        <li key={x.channel}>
          <span className={s.tick} aria-hidden>✓</span>
          Published to {channelLabel(x.channel)}
          {x.link && (<>{" · "}<a href={x.link} target="_blank" rel="noopener">open the post ↗</a></>)}
        </li>
      ))}
    </ul>
  );
  const errorBox = error && <p className={`error ${s.footError}`} role="alert">{error}</p>;
  const balance = credits !== null && <span className={s.balance}>you have {credits}</span>;
  const priceLine = (
    <div className={s.priceLine}>
      <span>1 pack · <span className={s.num}>{plural(price, "credit")}</span></span>
      {balance}
    </div>
  );
  const backBtn = onClose && <button className="btn btn-quiet btn-small" onClick={onClose}>Back to the list</button>;

  let body: React.ReactNode;
  let key: string;

  if (proposal.status === "rejected") {
    key = "rejected";
    body = (
      <>
        <p className={s.outcome}>
          Rejected: {proposal.rejectReason ? lower(proposal.rejectReason) : "no reason given"}.{" "}
          <span className={s.num}>0 credits used</span>
          {credits !== null && <span className={s.num}> · still {credits} left</span>}
        </p>
        <p className={s.note}>Kairos learns from the reason. The agents keep watching.</p>
        {backBtn && <div className={s.actions}>{backBtn}</div>}
      </>
    );
  } else if (proposal.status === "taken_down") {
    key = "taken";
    body = (
      <>
        <p className={s.outcome}>Taken down</p>
        <p className={s.note}>
          The {plural(price, "credit")} it used {price === 1 ? "is" : "are"} not returned.
          {credits !== null && <> You have <span className={s.num}>{credits}</span>.</>}
        </p>
        {backBtn && <div className={s.actions}>{backBtn}</div>}
      </>
    );
  } else if (proposal.autopilot && (proposal.status === "accepted" || proposal.status === "published")) {
    key = `auto-${proposal.status}-${confirmTake}`;
    body = (
      <>
        <p className={s.outcome}>
          Autopilot accepted this · <span className={s.num}>{plural(price, "credit")}</span>
        </p>
        {postedList}
        {proposal.status === "published" && !confirmTake && (
          <div className={s.actions}>
            <button className="btn btn-big" onClick={() => setConfirmTake(true)} disabled={pending !== null}>Take down</button>
          </div>
        )}
        {proposal.status === "published" && confirmTake && (
          <div className={s.confirm} role="group" aria-label="Take it down?">
            <p className={s.note}>Take it down? The {plural(price, "credit")} {price === 1 ? "is" : "are"} not returned.</p>
            <div className={s.actions}>
              <button className="btn btn-big" onClick={takeDown} disabled={pending !== null}>
                {pending === "takedown" ? "Taking down…" : "Yes, take it down"}
              </button>
              <button className="btn btn-quiet btn-big" onClick={() => setConfirmTake(false)} disabled={pending !== null}>Keep it</button>
            </div>
          </div>
        )}
        {errorBox}
      </>
    );
  } else if (proposal.status === "accepted" || proposal.status === "published") {
    key = "accepted";
    const onThis = channel ? posted.some((x) => x.channel === channel) : false;
    const video = channel ? proposal.drafts[channel]?.video : undefined;
    const clipNotReady = Boolean(video && video.state && video.state !== "ready");
    body = (
      <>
        <p className={s.outcome}>
          <span className={s.tick} aria-hidden>✓</span>
          Accepted · <span className={s.num}>{plural(price, "credit")} used</span>
          {credits !== null && <span className={s.num}> · {credits} left</span>}
          {delta !== null && <span className={s.delta} aria-hidden>−{delta}</span>}
        </p>
        {charge && (
          <p className={s.num}>Charged through CREEM · {charge.transactionId}{charge.test ? " (test)" : ""}</p>
        )}
        {postedList}
        {channel && (
          <div className={s.actions}>
            {!onThis && (
              <button className={`btn btn-primary btn-big ${s.grow}`} onClick={publish} disabled={pending !== null || clipNotReady}>
                {pending === "publish" ? "Publishing…" : `Publish to ${channelLabel(channel)}`}
              </button>
            )}
            <button className="btn btn-quiet" onClick={copy}>{copied === "ok" ? "Copied" : "Copy"}</button>
            <button className="btn btn-quiet" onClick={download}>Download</button>
          </div>
        )}
        {clipNotReady && !onThis && <p className={s.note}>The clip can go out once it is ready.</p>}
        {copied === "fail" && <p className={s.note}>Copy did not work here. Select the text and copy it.</p>}
        {errorBox}
      </>
    );
  } else if (lacking) {
    key = `short-${external}-${choosing}`;
    body = (
      <>
        {priceLine}
        <p className={s.outcome}>Not enough credits to accept this pack.</p>
        {!choosing ? (
          <div className={s.actions}>
            {external ? (
              <button className={`btn btn-primary btn-big ${s.grow}`} onClick={checkBalance} disabled={pending !== null}>
                {pending === "balance" ? "Checking…" : "I paid · check balance"}
              </button>
            ) : (
              <button className={`btn btn-primary btn-big ${s.grow}`} onClick={() => void openTopUp()} disabled={pending !== null}>
                {pending === "topup" ? "Opening checkout…" : "Top up"}
              </button>
            )}
            <button className="btn btn-big" onClick={() => setChoosing(true)} disabled={pending !== null}>Reject</button>
          </div>
        ) : (
          <Reasons pending={pending} onPick={reject} onBack={() => setChoosing(false)} />
        )}
        <p className={s.note}>Accept comes back here, on this pack, once the credits land. Rejecting is free.</p>
        {errorBox}
      </>
    );
  } else {
    key = `draft-${choosing}`;
    body = (
      <>
        {priceLine}
        {!choosing ? (
          <div className={s.actions}>
            <button className={`btn btn-primary btn-big ${s.grow}`} onClick={accept} disabled={pending !== null}>
              {pending === "accept" ? "Accepting…" : `Accept · ${plural(price, "credit")}`}
            </button>
            <button className="btn btn-big" onClick={() => setChoosing(true)} disabled={pending !== null}>Reject</button>
          </div>
        ) : (
          <Reasons pending={pending} onPick={reject} onBack={() => setChoosing(false)} />
        )}
        <p className={s.note}>You pay only if you accept. Rejecting is free.</p>
        {errorBox}
      </>
    );
  }

  return (
    <footer className={s.foot} aria-label="Decision">
      <div key={key} className={s.footIn}>{body}</div>
      <CheckoutSheet open={sheet} onClose={() => setSheet(false)} onPaid={paid} />
    </footer>
  );
}

function Reasons({ pending, onPick, onBack }: { pending: Pending; onPick: (r: string) => void; onBack: () => void }) {
  return (
    <div className={s.reasons} role="group" aria-label="Why not?">
      <span className={s.label}>Why not?</span>
      <div className={s.actions}>
        {REJECT_REASONS.map((r) => (
          <button key={r} className={`btn ${s.grow}`} onClick={() => onPick(r)} disabled={pending !== null}>
            {r}
          </button>
        ))}
        <button className="btn btn-quiet" onClick={onBack} disabled={pending !== null}>Keep it</button>
      </div>
    </div>
  );
}
