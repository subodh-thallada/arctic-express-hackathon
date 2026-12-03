"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Globe, LoaderCircle } from "lucide-react";
import { isSample } from "@/lib/api";
import { hostOf } from "./scene";
import s from "./canvas.module.css";

// The one input of the product: a website, always the first row of the Company stack. On the empty canvas
// it waits there with its arrow; afterwards it stays editable (change it and the canvas rebuilds).
export function SiteField({ url, big, first, busy, onSubmit }: { url?: string; big?: boolean; first?: boolean; busy?: boolean; onSubmit: (url: string) => void }) {
  const [v, setV] = useState(url ? hostOf(url) : "");
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    setV(url ? hostOf(url) : "");
    setBroken(false);
  }, [url]);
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
        onKeyDown={(e) => e.key === "Escape" && setV(url ? hostOf(url) : "")}
      />
      {(big || first || changed) && (
        <button type="submit" className={s.go} disabled={!changed || busy} aria-label="Start" title="Kairos reads the site and builds the canvas">
          {busy ? <LoaderCircle className={`${s.i} ${s.spin}`} /> : <ArrowRight className={s.i} />}
        </button>
      )}
    </form>
  );
}
