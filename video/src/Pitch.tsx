import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bolt, Callout, Captions, ease, Eyebrow, Field, Glass, Logo, Phone, Rise, Screen } from "./parts";
import { FOOTAGE } from "./footage";
import { C, mono } from "./theme";
import { FPS, Scene, SCENES, scene, TOTAL } from "./timeline";

// Music sits under the voice and lifts in the breaths between lines.
function musicVolume(f: number) {
  const talking = SCENES.some((s) => f >= s.voiceFrom - 6 && f <= s.voiceFrom + s.voiceSeconds * FPS + 4);
  const base = talking ? 0.11 : 0.24;
  const fadeOut = interpolate(f, [TOTAL - 45, TOTAL], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeIn = interpolate(f, [0, 20], [0.4, 1], { extrapolateRight: "clamp" });
  return base * fadeOut * fadeIn;
}

const at = (s: Scene, word: string, nth = 0) => {
  const hits = s.words.filter((w) => w.w.replace(/[^\w]/g, "").toLowerCase() === word.toLowerCase());
  const w = hits[nth] ?? hits[0];
  return w ? Math.round(0.3 * FPS + w.s * FPS) : 0;
};

function Hook({ s }: { s: Scene }) {
  const f = useCurrentFrame();
  const gone = at(s, "gone");
  const lines = [
    { t: "A trend lives for", b: "hours.", k: at(s, "trend") - 4, color: C.ink },
    { t: "An agency needs", b: "a week.", k: at(s, "agency") - 4, color: C.ink },
  ];
  const fadeAll = interpolate(f, [gone + 2, gone + 16], [1, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const timer = Math.max(0, 6 * 3600 - Math.floor((f / s.frames) * 6 * 3600 * 1.05));
  const hh = String(Math.floor(timer / 3600)).padStart(2, "0");
  const mm = String(Math.floor((timer % 3600) / 60)).padStart(2, "0");
  const ss = String(timer % 60).padStart(2, "0");
  return (
    <Field>
      <div style={{ position: "absolute", top: 70, right: 80, fontFamily: mono, fontSize: 30, color: timer < 3600 ? C.red : C.soft, letterSpacing: 2 }}>
        TREND WINDOW {hh}:{mm}:{ss}
      </div>
      <div style={{ position: "absolute", left: 160, top: 300, opacity: fadeAll }}>
        {lines.map((l, i) => (
          <Rise key={i} at={l.k} style={{ fontSize: 112, fontWeight: 700, letterSpacing: -3.5, lineHeight: 1.12 }}>
            {l.t} <span style={{ color: C.accent }}>{l.b}</span>
          </Rise>
        ))}
      </div>
      <Rise at={gone - 10} style={{ position: "absolute", left: 160, top: 610, fontSize: 112, fontWeight: 800, letterSpacing: -3.5, color: C.ink }}>
        The moment is gone.
      </Rise>
    </Field>
  );
}

function Intro({ s }: { s: Scene }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - 2, fps, config: { damping: 13, stiffness: 120 } });
  const tag = at(s, "AI");
  return (
    <Field>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26, transform: `scale(${0.7 + p * 0.3})`, opacity: p }}>
          <Bolt size={150} />
          <span style={{ fontSize: 190, fontWeight: 700, letterSpacing: -7 }}>Kairos</span>
        </div>
        <Rise at={at(s, "Greek") - 2} style={{ fontFamily: mono, fontSize: 34, color: C.soft, letterSpacing: 3, marginTop: 6 }}>
          καιρός · THE RIGHT MOMENT
        </Rise>
        <Rise at={tag} style={{ marginTop: 70, fontSize: 52, fontWeight: 600, letterSpacing: -1, textAlign: "center", lineHeight: 1.3 }}>
          An AI marketing agency that watches your market live,
          <br />
          <span style={{ color: C.accent }}>and makes the post and the video the minute a trend appears.</span>
        </Rise>
      </AbsoluteFill>
    </Field>
  );
}

function Demo({ s, n, label, children }: { s: Scene; n: string; label: string; children?: React.ReactNode }) {
  const clip = FOOTAGE[s.id as keyof typeof FOOTAGE];
  return (
    <Field>
      <Eyebrow n={n} label={label} />
      {clip && <Screen src={clip.src} startFrom={clip.start} rate={clip.rate} cams={clip.cams} width={clip.width} left={clip.left} still={clip.still} />}
      {children}
    </Field>
  );
}

function ScoreBars({ s }: { s: Scene }) {
  const f = useCurrentFrame();
  const parts = [
    { k: "Independent sources", max: 40, w: at(s, "independent") },
    { k: "Recency", max: 30, w: at(s, "recency") },
    { k: "Momentum", max: 20, w: at(s, "momentum") },
    { k: "Brand fit", max: 10, w: at(s, "brand") },
  ];
  const zones = at(s, "Weak");
  const now = at(s, "Eighty");
  return (
    <Glass style={{ position: "absolute", right: 70, top: 190, width: 600, padding: "34px 40px" }}>
      <div style={{ fontFamily: mono, fontSize: 20, letterSpacing: 2.5, color: C.soft }}>CONFIDENCE SCORE · 0–100</div>
      {parts.map((p) => {
        const g = interpolate(f - p.w, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
        return (
          <div key={p.k} style={{ marginTop: 26, opacity: 0.3 + g * 0.7 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, fontWeight: 600 }}>
              <span>{p.k}</span>
              <span style={{ fontFamily: mono, color: C.accent }}>up to {p.max}</span>
            </div>
            <div style={{ marginTop: 10, height: 12, borderRadius: 6, background: "rgba(26,22,56,.08)" }}>
              <div style={{ width: `${(p.max / 40) * 100 * g}%`, height: 12, borderRadius: 6, background: `linear-gradient(90deg, ${C.accentAlt}, ${C.accent})` }} />
            </div>
          </div>
        );
      })}
      <Rise at={zones} style={{ marginTop: 40, display: "flex", height: 54, borderRadius: 14, overflow: "hidden", fontSize: 22, fontWeight: 600, color: "#fff" }}>
        <div style={{ flex: 50, background: "#b9b8c9", display: "flex", alignItems: "center", justifyContent: "center" }}>&lt;50 declined</div>
        <div style={{ flex: 30, background: C.accentAlt, display: "flex", alignItems: "center", justifyContent: "center" }}>proposed</div>
        <div style={{ flex: 20, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f > now ? 1 + 0.06 * Math.max(0, Math.sin((f - now) / 4)) * Math.exp(-(f - now) / 30) : 1})` }}>80+ now</div>
      </Rise>
    </Glass>
  );
}

function Business({ s }: { s: Scene }) {
  const cards = [
    { k: "Watching", v: "Free", sub: "Keenable reads the web around the clock", w: at(s, "Watching"), tone: C.ink },
    { k: "A yes", v: "1 credit", sub: "Charged through CREEM, once, on Approve", w: at(s, "yes"), tone: C.accent },
    { k: "A no", v: "0", sub: "Rejected work costs you nothing", w: at(s, "yes") + 10, tone: C.ink },
    { k: "Our cost per clip", v: "≈ $0.15", sub: "Higgsfield Wan 3.0, 480p, 4 s (measured)", w: at(s, "clip"), tone: C.green },
  ];
  return (
    <Field>
      <Eyebrow n="06" label="How it makes money" />
      <Rise at={2} style={{ position: "absolute", left: 160, top: 150, fontSize: 84, fontWeight: 700, letterSpacing: -2.5 }}>
        You only pay for a <span style={{ color: C.accent }}>yes.</span>
      </Rise>
      <div style={{ position: "absolute", left: 160, right: 160, top: 360, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 30 }}>
        {cards.map((c) => (
          <Rise key={c.k} at={c.w}>
            <Glass style={{ padding: "38px 34px", height: 330 }}>
              <div style={{ fontFamily: mono, fontSize: 21, letterSpacing: 2, color: C.soft, textTransform: "uppercase" }}>{c.k}</div>
              <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -3, color: c.tone, marginTop: 26 }}>{c.v}</div>
              <div style={{ fontSize: 26, color: C.soft, marginTop: 20, lineHeight: 1.35 }}>{c.sub}</div>
            </Glass>
          </Rise>
        ))}
      </div>
      <Rise at={at(s, "CREEM")} style={{ position: "absolute", left: 160, top: 740, display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: C.soft }}>
        Plans and top-ups sold through <Logo src="brand/creem.svg" h={34} /><b style={{ color: C.ink }}>CREEM</b>
      </Rise>
    </Field>
  );
}

function Stack({ s }: { s: Scene }) {
  const tiles = [
    { name: "Boat", role: "runs the agency 24/7 on a VM", logo: null, w: at(s, "Boat") },
    { name: "Verda", role: "inference writes every post", logo: null, w: at(s, "Verda") },
    { name: "Keenable", role: "Fetch · Search · Monitors: how it sees", logo: "brand/keenable.png", w: at(s, "sees") },
    { name: "CREEM", role: "plans, credits, checkout: how it earns", logo: "brand/creem.svg", w: at(s, "earns") },
    { name: "Higgsfield", role: "renders the short video", logo: "brand/higgsfield.png", w: at(s, "earns") + 12 },
  ];
  return (
    <Field>
      <Eyebrow n="07" label="Built during the Ground Hack" />
      <div style={{ position: "absolute", left: 160, right: 160, top: 190, display: "flex", flexDirection: "column", gap: 22 }}>
        {tiles.map((t) => (
          <Rise key={t.name} at={t.w} dy={0} style={{ transform: "none" }}>
            <Glass style={{ display: "flex", alignItems: "center", gap: 34, padding: "26px 40px", borderRadius: 24 }}>
              <div style={{ width: 70, display: "flex", justifyContent: "center" }}>{t.logo ? <Logo src={t.logo} h={50} /> : <div style={{ width: 50, height: 50, borderRadius: 14, background: C.ink, color: "#fff", fontWeight: 700, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>{t.name[0]}</div>}</div>
              <div style={{ fontSize: 46, fontWeight: 700, letterSpacing: -1, width: 330 }}>{t.name}</div>
              <div style={{ fontSize: 32, color: C.soft }}>{t.role}</div>
            </Glass>
          </Rise>
        ))}
      </div>
    </Field>
  );
}

function Close({ s }: { s: Scene }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: { damping: 15 } });
  const words = [
    { t: "First to spot it.", w: at(s, "First") },
    { t: "Fastest to post it.", w: at(s, "Fastest") },
  ];
  return (
    <Field>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: p, transform: `scale(${0.85 + p * 0.15})` }}>
          <Bolt size={110} />
          <span style={{ fontSize: 140, fontWeight: 700, letterSpacing: -5 }}>Kairos</span>
        </div>
        <div style={{ display: "flex", gap: 36, marginTop: 40 }}>
          {words.map((w) => (
            <Rise key={w.t} at={w.w} style={{ fontSize: 58, fontWeight: 600, letterSpacing: -1.5 }}>{w.t}</Rise>
          ))}
        </div>
        <Rise at={at(s, "only") - 6} style={{ fontSize: 58, fontWeight: 700, letterSpacing: -1.5, color: C.accent, marginTop: 14 }}>
          You only pay for a yes.
        </Rise>
        <Rise at={at(s, "yes") + 8} style={{ marginTop: 70, fontFamily: mono, fontSize: 30, color: C.soft, letterSpacing: 1.5, textAlign: "center", lineHeight: 1.7 }}>
          kairos-agency-gamma.vercel.app
          <br />
          ARCTIC EXPRESS · KEENABLE × CREEM TRACK · 2026
        </Rise>
      </AbsoluteFill>
    </Field>
  );
}

function Body({ s }: { s: Scene }) {
  switch (s.id) {
    case "hook":
      return <Hook s={s} />;
    case "intro":
      return <Intro s={s} />;
    case "start":
      return (
        <Demo s={s} n="01" label="Paste your website">
          <Callout at={at(s, "Keenable")} x={90} y={880} tone="light"><Logo src="brand/keenable.png" h={32} /> Keenable Fetch reads the site</Callout>
          <Callout at={at(s, "Product")} x={1180} y={880} tone="dark">product · audience · tone · competitors</Callout>
        </Demo>
      );
    case "watch":
      return (
        <Demo s={s} n="02" label="Watch the live web">
          <Callout at={at(s, "Search")} x={90} y={880} tone="light"><Logo src="brand/keenable.png" h={32} /> Search + Monitors, 24/7</Callout>
          <Callout at={at(s, "Reddit")} x={1060} y={880} tone="dark">
            <Logo src="brand/reddit.svg" h={30} /><Logo src="brand/hackernews.svg" h={30} /><Logo src="brand/youtube.svg" h={30} /> changelogs · news · trend pages
          </Callout>
        </Demo>
      );
    case "score":
      return <Demo s={s} n="03" label="Score every signal"><ScoreBars s={s} /></Demo>;
    case "make":
      return (
        <Field>
          <Eyebrow n="04" label="Make the pack" />
          <div style={{ position: "absolute", left: 140, top: 200, width: 620 }}>
            <Rise at={4} style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2.4, lineHeight: 1.08 }}>
              Post and Reel, <span style={{ color: C.accent }}>in your voice.</span>
            </Rise>
            <Rise at={at(s, "Higgsfield")} style={{ marginTop: 44, display: "flex", alignItems: "center", gap: 16, fontSize: 32, color: C.soft }}>
              <Logo src="brand/higgsfield.png" h={40} /> Clips render on Higgsfield
            </Rise>
            <Rise at={at(s, "source")} style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 16, fontSize: 32, color: C.soft }}>
              <span style={{ fontFamily: mono, color: C.accent }}>↗</span> Every claim links its source
            </Rise>
          </div>
          <div style={{ position: "absolute", right: 150, top: 150, display: "flex", gap: 50 }}>
            <Phone src="footage/run-4.mp4" at={6} label="for CREEM" />
            <Phone src="footage/run-3.mp4" at={14} label="for Keenable" />
          </div>
        </Field>
      );
    case "approve":
      return (
        <Demo s={s} n="05" label="You say yes">
          <Callout at={at(s, "credit")} x={90} y={880} tone="accent">−1 credit · charged through <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", color: C.ink, borderRadius: 999, padding: "4px 14px 4px 10px" }}><Logo src="brand/creem.svg" h={24} />CREEM</span></Callout>
          <Callout at={at(s, "Reject")} x={1300} y={880} tone="light">Reject = free</Callout>
        </Demo>
      );
    case "business":
      return <Business s={s} />;
    case "stack":
      return <Stack s={s} />;
    case "close":
      return <Close s={s} />;
  }
}

// A short cross-fade into each scene keeps the cut soft without slowing the pace.
function Fade({ frames, children }: { frames: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, frames - 4, frames], [0, 1, 1, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
}

export function Pitch() {
  return (
    <AbsoluteFill style={{ background: C.field }}>
      <Audio src={staticFile("music.wav")} volume={musicVolume} />
      {SCENES.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={s.id}>
          <Fade frames={s.frames}>
            <Body s={s} />
          </Fade>
          <Sequence from={s.voiceFrom - s.from} name={`${s.id} voice`}>
            <Audio src={staticFile(`vo/${s.id}.mp3`)} volume={1} />
          </Sequence>
          {s.id !== "hook" && s.id !== "close" && <Captions words={s.words} offset={s.voiceFrom - s.from} />}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}

export { scene };
