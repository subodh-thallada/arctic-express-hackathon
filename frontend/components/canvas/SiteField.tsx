"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Globe, LoaderCircle } from "lucide-react";
import { isSample } from "@/lib/api";
import { hostOf } from "./scene";
import s from "./canvas.module.css";

// The one input of the product: a website, always the first row of the Company stack. On the empty canvas
// it waits there with its arrow; afterwards it stays editable (change it and the canvas rebuilds).
export function SiteField({ url, big, first, busy, fill, onSubmit }: { url?: string; big?: boolean; first?: boolean; busy?: boolean; fill?: string; onSubmit: (url: string) => void }) {
  // The demo runs on Keenable: the empty canvas comes with keenable.ai already in the field (156).
  const empty = first ? "keenable.ai" : "";
  const [v, setV] = useState(url ? hostOf(url) : empty);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    setV(url ? hostOf(url) : empty);
    setBroken(false);
  }, [url]);
  // An example chip types its domain in (~250ms), then starts exactly as Enter would.
  useEffect(() => {
    if (!fill) return;
    let i = 0;
    const step = Math.max(12, Math.round(250 / fill.length));
    const t = setInterval(() => {
      i += 1;
      setV(fill.slice(0, i));
      if (i >= fill.length) {
        clearInterval(t);
        onSubmit(fill);
      }
    }, step);
    return () => clearInterval(t);
  }, [fill]); // eslint-disable-line react-hooks/exhaustive-deps
  const host = hostOf(v);
  const changed = v.trim() !== "" && (!url || host !== hostOf(url));
  // A favicon only for a real host the field already holds; the sample's companies are invented, so none.
  const mark = url && !changed && !broken && !isSample ? <img src={`https://${host}/favicon.ico`} alt="" onError={() => setBroken(true)} /> : <Globe className={s.i} />;
  return (
    <form
      className={`${s.g} ${s.site}`}
      data-big={big || undefined}
      data-field
      onSubmit={(e) => {
        e.preventDefault();
        if (changed && !busy) onSubmit(v.trim());
      }}
    >
      <span className={s.siteMark}>{mark}</span>
      <input
        aria-label="Company website"
        value={v}
        placeholder="paste your website"
        spellCheck={false}
        autoFocus={big || first}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setV(url ? hostOf(url) : empty)}
      />
      {(big || first || changed) && (
        <button type="submit" className={s.go} disabled={!changed || busy} aria-label="Start" title="Kairos reads the site and builds the canvas">
          {busy ? <LoaderCircle className={`${s.i} ${s.spin}`} /> : <ArrowRight className={s.i} />}
        </button>
      )}
    </form>
  );
}
