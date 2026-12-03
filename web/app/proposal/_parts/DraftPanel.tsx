"use client";
import { useEffect, useState } from "react";
import { api, CHANNELS, type Channel, type Draft, type Proposal } from "@/lib/api";
import { readError } from "./readError";
import s from "../[id]/proposal.module.css";

const VERTICAL: Channel[] = ["instagram", "tiktok"];

function VideoFrame({ video, channel, hook }: { video: NonNullable<Draft["video"]>; channel: Channel; hook: string }) {
  const shape = VERTICAL.includes(channel) ? s.vertical : s.wide;
  return (
    <div className={`${s.frame} ${shape}`}>
      {video.url ? (
        <video src={video.url} controls muted playsInline preload="metadata" aria-label={video.label} />
      ) : (
        <div className={s.placeholder}>
          <p className={s.hook}>{hook}</p>
          <span className={s.play} aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
          </span>
          <p className={s.frameLabel}>{video.label}</p>
        </div>
      )}
    </div>
  );
}

type Props = {
  proposal: Proposal;
  channel: Channel | null;
  onChannel: (c: Channel) => void;
  onSaved: (p: Proposal) => void;
  trendTitle: string;
  companyName: string | null;
};

export function DraftPanel({ proposal, channel, onChannel, onSaved, trendTitle, companyName }: Props) {
  const draft = channel ? proposal.drafts[channel] : undefined;
  const label = CHANNELS.find((c) => c.id === channel)?.label ?? "";
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Once it is out in the world or turned down, the words are settled.
  const editable = proposal.status === "draft" || proposal.status === "accepted";

  useEffect(() => {
    setEditing(false);
    setError(null);
  }, [channel, proposal.id]);

  const startEdit = () => {
    setText(draft?.text ?? "");
    setError(null);
    setEditing(true);
  };
  const save = async () => {
    if (!channel || saving) return;
    setSaving(true);
    setError(null);
    try {
      onSaved(await api.editDraft(proposal.id, channel, text));
      setEditing(false);
    } catch (e) {
      setError(readError(e));
    } finally {
      setSaving(false);
    }
  };

  const name = companyName || "Your company";
  const statusWord = { draft: "draft", accepted: "accepted", rejected: "rejected", published: "published" }[proposal.status];

  return (
    <section className={`${s.col} fade-up`} aria-label="The draft">
      <div className={s.rowBetween}>
        <p className="eyebrow">The draft</p>
      </div>
      <div className={s.tabs} role="tablist" aria-label="Channel">
        {CHANNELS.map((c) => {
          const has = Boolean(proposal.drafts[c.id]);
          const on = c.id === channel;
          return (
            <button
              key={c.id}
              role="tab"
              aria-selected={on}
              disabled={!has}
              title={has ? undefined : `No ${c.label} draft in this proposal`}
              className={`chip ${s.tab}${on ? " is-live" : ""}`}
              onClick={() => onChannel(c.id)}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {!draft || !channel ? (
        <div className={`glass ${s.panel}`}>
          <div className="state">No drafts came with this proposal.</div>
        </div>
      ) : (
        <div className={s.preview} role="tabpanel" aria-label={`${label} post preview`}>
          <div className={s.postHead}>
            <span className={s.avatar} aria-hidden>{name.trim().charAt(0).toUpperCase()}</span>
            <div style={{ minWidth: 0 }}>
              <p className={s.postName}>{name}</p>
              <p className={s.postMeta}>{label} · {statusWord}</p>
            </div>
          </div>

          {draft.video && <VideoFrame video={draft.video} channel={channel} hook={trendTitle} />}

          {editing ? (
            <div className={s.editor}>
              <textarea
                className="input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-label={`${label} text`}
                autoFocus
              />
              {error && <p className="error">{error}</p>}
              <div className={s.editorActions}>
                <button className="btn btn-quiet btn-small" onClick={() => setEditing(false)} disabled={saving}>Cancel</button>
                <button className="btn btn-primary btn-small" onClick={save} disabled={saving || !text.trim()}>
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </div>
          ) : (
            <p className={s.postText}>{draft.text}</p>
          )}

          {!editing && (
            <div className={s.postFoot}>
              <span className="mono faint" style={{ fontSize: "0.75rem" }}>{draft.text.length} characters</span>
              {editable && <button className="btn btn-quiet btn-small" onClick={startEdit}>Edit</button>}
            </div>
          )}

          <div className={`${s.watermark}${proposal.status === "draft" ? "" : ` ${s.watermarkGone}`}`} aria-hidden>
            <span>DRAFT</span>
          </div>
        </div>
      )}
    </section>
  );
}
