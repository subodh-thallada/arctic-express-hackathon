"use client";
import { useEffect, useRef, useState } from "react";
import { api, type Drop as DropItem, type DropKind, type Learning } from "@/lib/api";
import s from "./drop.module.css";

const KINDS: { id: DropKind; label: string; hint: string; field: string }[] = [
  { id: "own_post", label: "Your own post or video", hint: "Drafts follow its length and voice.", field: "Paste a link to your post" },
  { id: "demo", label: "Demo clip or screenshots", hint: "Used after the hook in short videos.", field: "File name or link" },
  { id: "brand", label: "Brand kit", hint: "Logo, colours, fonts for stills and cards.", field: "File name or link" },
  { id: "document", label: "Document", hint: "Deck, changelog, pricing: facts for drafts.", field: "File name or link" },
  { id: "liked_link", label: "A post you like", hint: "More like this: format and hook only. Kairos never reuses anyone's footage, music or words.", field: "Paste the link" },
  { id: "date", label: "A date that matters", hint: "Launches, events, price changes.", field: "What happens" },
  { id: "note", label: "A note", hint: "Becomes a guardrail: Kairos will never do it.", field: "e.g. never mention pricing before launch" },
];

// Files stay in this browser: only the name is kept, nothing is uploaded.
function guess(f: File): DropKind {
  const n = f.name.toLowerCase();
  if (/logo|brand|font|colou?r/.test(n)) return "brand";
  if (f.type.startsWith("video/") || f.type.startsWith("image/")) return "demo";
  return "document";
}

export function DropZone() {
  const [kind, setKind] = useState<DropKind>("own_post");
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [over, setOver] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const k = KINDS.find((x) => x.id === kind)!;

  const add = async (d: { kind: DropKind; name: string; detail?: string }) => {
    setErr(null);
    try {
      await api.addDrop(d);
      setText("");
      setDate("");
      window.dispatchEvent(new Event("drops-changed"));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not add it.");
    }
  };
  const files = (list: FileList | null) => {
    if (!list) return;
    Array.from(list).forEach((f) => add({ kind: guess(f), name: f.name, detail: `${Math.max(1, Math.round(f.size / 1024))} KB, kept in this browser` }));
  };

  return (
    <section className={s.card} aria-labelledby="drop-title">
      <div className={s.head}>
        <h2 id="drop-title">The drop</h2>
        <p className={s.sub}>Give Kairos something so it gets better. Files stay in this browser.</p>
      </div>
      <div
        className={`${s.zone} ${over ? s.over : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); files(e.dataTransfer.files); }}
      >
        <span>Drag files here: your posts and videos, a demo clip, screenshots, a brand kit, a deck.</span>
        <button className="btn btn-small" onClick={() => file.current?.click()}>Choose files</button>
        <input ref={file} type="file" multiple hidden onChange={(e) => files(e.target.files)} />
      </div>
      <div className={s.kinds} role="radiogroup" aria-label="What is it">
        {KINDS.map((x) => (
          <button key={x.id} role="radio" aria-checked={kind === x.id} className={`${s.kind} ${kind === x.id ? s.kindOn : ""}`} onClick={() => setKind(x.id)}>
            {x.label}
          </button>
        ))}
      </div>
      <p className={s.hint}>{k.hint}</p>
      <form className={s.form} onSubmit={(e) => { e.preventDefault(); add({ kind, name: text, detail: kind === "date" ? date : undefined }); }}>
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={k.field} aria-label={k.field} />
        {kind === "date" && <input className={`input ${s.date}`} type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" />}
        <button className="btn btn-primary" type="submit">Add</button>
      </form>
      {err && <p className="error" role="alert">{err}</p>}
    </section>
  );
}

const FROM: Record<Learning["from"], string> = { accept: "From a yes", reject: "From a no", edit: "From your edit", drop: "From the drop", seed: "From your site" };

// What each decision and each drop changed, newest first. A dropped item can be taken back here.
export function Learned() {
  const [items, setItems] = useState<Learning[]>([]);
  const [drops, setDrops] = useState<DropItem[]>([]);
  useEffect(() => {
    const load = () => {
      api.getLearnings().then(setItems).catch(() => setItems([]));
      api.getDrops().then(setDrops).catch(() => setDrops([]));
    };
    load();
    const evs = ["drops-changed", "wallet-changed", "workspace-changed"];
    evs.forEach((e) => window.addEventListener(e, load));
    return () => evs.forEach((e) => window.removeEventListener(e, load));
  }, []);
  const remove = (id: string) => api.removeDrop(id).then(() => window.dispatchEvent(new Event("drops-changed")));

  return (
    <section className={s.card} aria-labelledby="learned-title">
      <div className={s.head}>
        <h2 id="learned-title">What Kairos has learned about you</h2>
        <p className={s.sub}>Every yes, no, edit and drop changes the next draft.</p>
      </div>
      {items.length === 0 ? (
        <p className={s.sub}>Nothing yet. Accept, reject with a reason, edit a draft or drop something in.</p>
      ) : (
        <ul className={s.list}>
          {items.map((l) => {
            const d = l.dropId ? drops.find((x) => x.id === l.dropId) : undefined;
            return (
              <li key={l.id} className={s.item}>
                <span className={s.from}>{FROM[l.from]}</span>
                <span className={s.text}>{l.text}</span>
                {d && <button className="btn btn-small btn-quiet" onClick={() => remove(d.id)} aria-label={`Remove ${d.name}`}>Remove</button>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
