"use client";
import { useEffect, useState } from "react";
import { api, CHANNELS, type Channel, type Draft, type Proposal } from "@/lib/api";
import { readError } from "./readError";
import s from "./proposal.module.css";

const VIDEO: Channel[] = ["tiktok", "instagram", "youtube"];
const VERTICAL: Channel[] = ["instagram", "tiktok"];

export const channelLabel = (c: Channel) => CHANNELS.find((x) => x.id === c)?.label ?? c;
const isClip = (p: Proposal, c: Channel) => VIDEO.includes(c) && Boolean(p.drafts[c]?.video);

// The pack is read as "post, post, clip": text channels first, then the video ones under one name.
export function tabsFor(p: Proposal): { id: Channel; label: string }[] {
  const present = CHANNELS.filter((c) => p.drafts[c.id]).map((c) => c.id);
  const clips = present.filter((c) => isClip(p, c));
  const text = present.filter((c) => !clips.includes(c));
  return [
    ...text.map((id) => ({ id, label: channelLabel(id) })),
    ...clips.map((id) => ({ id, label: clips.length > 1 ? `Clip · ${channelLabel(id)}` : "Clip" })),
  ];
}

function Clip({ video, channel, hook }: { video: NonNullable<Draft["video"]>; channel: Channel; hook: string }) {
  const state = video.state ?? (video.url ? "ready" : "still");
  return (
    <div className={s.clip}>
      <div className={`${s.frame} ${VERTICAL.includes(channel) ? s.vertical : s.wide}`}>
        {state === "ready" && video.url ? (
          <video src={video.url} controls muted playsInline preload="metadata" aria-label={video.label} />
        ) : (
          <div className={s.placeholder}>
            <p className={s.hook}>{hook}</p>
            {state === "rendering" && <span className={`spinner ${s.frameSpin}`} aria-hidden />}
          </div>
        )}
      </div>
      <div className={s.clipMeta} aria-live="polite">
        <span className={s.clipState} key={state}>
          {state === "still" && "Still preview · the clip is made when you accept"}
          {state === "rendering" && (<><span className={`spinner ${s.inlineSpin}`} aria-hidden /> Rendering the clip</>)}
          {state === "ready" && "Clip ready"}
        </span>
        <span className={s.clipLabel}>{video.label}</span>
      </div>
    </div>
  );
}

type Props = {
  proposal: Proposal;
  channel: Channel | null;
  onChannel: (c: Channel) => void;
  onSaved: (p: Proposal) => void;
  trendTitle: string;
};

export function DraftPanel({ proposal, channel, onChannel, onSaved, trendTitle }: Props) {
  const tabs = tabsFor(proposal);
  const draft = channel ? proposal.drafts[channel] : undefined;
  const label = channel ? channelLabel(channel) : "";
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  // Once it is out in the world or turned down, the words are settled.
  const editable = proposal.status === "draft" || proposal.status === "accepted";

  useEffect(() => {
    setEditing(false);
    setError(null);
  }, [channel, proposal.id]);

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 1800);
    return () => clearTimeout(t);
  }, [saved]);

  const startEdit = () => {
    setText(draft?.text ?? "");
    setError(null);
    setEditing(true);
  };
  const save = async () => {
    if (!channel || saving || !text.trim()) return;
    setSaving(true);
    setError(null);
    try {
      onSaved(await api.editDraft(proposal.id, channel, text));
      setEditing(false);
      setSaved(true);
    } catch (e) {
      setError(readError(e));
    } finally {
      setSaving(false);
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    // Esc here leaves the editor, not the whole pack, so it must not reach the overlay's listener.
    if (e.key === "Escape") {
      e.stopPropagation();
      if (!saving) setEditing(false);
    }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      void save();
    }
  };

  return (
    <section className={s.draft} aria-label="The pack">
      <div className={s.tabRow}>
        <div className={s.tabs} role="tablist" aria-label="Channel">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={t.id === channel}
              className={`${s.tab}${t.id === channel ? ` ${s.tabOn}` : ""}`}
              onClick={() => onChannel(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className={s.label}>
          {saved && <span className={s.flash} role="status">Saved · </span>}
          {proposal.status === "draft" && "Draft"}
        </span>
      </div>

      {!draft || !channel ? (
        <p className={`${s.box} ${s.emptyText}`}>No drafts came with this pack.</p>
      ) : (
        <div className={s.box} role="tabpanel" aria-label={`${label} draft`}>
          {draft.video && <Clip video={draft.video} channel={channel} hook={trendTitle} />}

          {editing ? (
            <div className={s.editor}>
              <textarea
                className="input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={onKey}
                aria-label={`${label} text`}
                autoFocus
              />
              {error && <p className="error" role="alert">{error}</p>}
              <div className={s.editorActions}>
                <span className={s.hint}><kbd>⌘</kbd><kbd>↵</kbd> save · <kbd>Esc</kbd> cancel</span>
                <button className="btn btn-quiet btn-small" onClick={() => setEditing(false)} disabled={saving}>Cancel</button>
                <button className="btn btn-small" onClick={save} disabled={saving || !text.trim()}>
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </div>
          ) : (
            <div className={s.textRow}>
              <p className={s.postText}>{draft.text}</p>
              {editable && (
                <button className={`btn btn-quiet btn-small ${s.editBtn}`} onClick={startEdit} aria-label={`Edit the ${label} text`}>
                  Edit
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
