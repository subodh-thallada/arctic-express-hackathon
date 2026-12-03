import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, mono, sans, shadow } from "./theme";
import type { Word } from "./timeline";

export const ease = Easing.bezier(0.22, 1, 0.36, 1);

export function Field({ children }: { children?: React.ReactNode }) {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 90) * 60;
  return (
    <AbsoluteFill style={{ background: C.field, fontFamily: sans, color: C.ink }}>
      <AbsoluteFill style={{ background: `radial-gradient(900px 600px at ${30 + drift / 20}% ${20 + drift / 30}%, rgba(143,127,240,.22), transparent 70%), radial-gradient(800px 600px at 85% 90%, rgba(47,107,240,.14), transparent 70%), linear-gradient(180deg, #f1f1f5, #e3e3ea)` }} />
      {children}
    </AbsoluteFill>
  );
}

export function Bolt({ size = 64, color = C.bolt }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M13.6 2.2 4.4 13.1c-.4.5 0 1.2.6 1.2h5.6l-1.4 7.2c-.1.7.8 1.1 1.2.5l9.2-10.9c.4-.5 0-1.2-.6-1.2h-5.6l1.4-7.2c.1-.7-.8-1.1-1.2-.5Z" />
    </svg>
  );
}

export function Rise({ at = 0, children, dy = 28, style }: { at?: number; children: React.ReactNode; dy?: number; style?: React.CSSProperties }) {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * dy}px)`, filter: `blur(${(1 - p) * 6}px)`, ...style }}>{children}</div>;
}

export function Eyebrow({ n, label }: { n: string; label: string }) {
  return (
    <Rise at={4} style={{ position: "absolute", top: 54, left: 72, display: "flex", gap: 14, alignItems: "center", fontFamily: mono, fontSize: 22, letterSpacing: 3, color: C.soft, textTransform: "uppercase" }}>
      <span style={{ color: C.accent }}>{n}</span>
      <span style={{ width: 28, height: 1.5, background: C.faint }} />
      <span>{label}</span>
    </Rise>
  );
}

export function Glass({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ background: C.glass, border: `1.5px solid ${C.rim}`, borderRadius: 28, boxShadow: shadow, backdropFilter: "blur(18px)", ...style }}>{children}</div>;
}

// A browser window around the screen recording; `cam` keys move the camera over the page in source pixels.
export type Cam = { at: number; x: number; y: number; z: number };
export function Screen({ src, startFrom, rate = 1, cams, width = 1500, top = 150, left, enter = 0, still }: { src: string; startFrom: number; rate?: number; cams: Cam[]; width?: number; top?: number; left?: number; enter?: number; still?: boolean }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = (width * 1080) / 1920;
  const pop = spring({ frame: f - enter, fps, config: { damping: 200 } });
  const at = (k: keyof Cam) => (cams.length === 1 ? cams[0][k] : interpolate(f, cams.map((c) => c.at), cams.map((c) => c[k]), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }));
  const z = at("z");
  const s = width / 1920;
  const tx = -(at("x") - 960 / z) * z * s;
  const ty = -(at("y") - 540 / z) * z * s;
  return (
    <div style={{ position: "absolute", left: left ?? (1920 - width) / 2, top, width, opacity: pop, transform: `translateY(${(1 - pop) * 40}px) scale(${0.96 + pop * 0.04})` }}>
      <div style={{ borderRadius: 22, overflow: "hidden", boxShadow: "0 40px 90px rgba(30,22,90,.22), 0 4px 14px rgba(30,22,90,.08)", border: "1.5px solid rgba(255,255,255,.9)", background: "#fff" }}>
        <div style={{ height: 44, background: "rgba(250,250,252,.96)", display: "flex", alignItems: "center", gap: 9, padding: "0 18px", borderBottom: "1px solid #ececf2" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
          <div style={{ marginLeft: 22, flex: 1, maxWidth: 560, height: 28, borderRadius: 8, background: "#efeff4", fontFamily: mono, fontSize: 15, color: C.soft, display: "flex", alignItems: "center", paddingLeft: 14 }}>kairos-agency-gamma.vercel.app</div>
        </div>
        <div style={{ width, height: h, overflow: "hidden", position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z * s})` }}>
            {still ? <Img src={staticFile(src)} style={{ width: 1920, height: 1200 }} /> : <OffthreadVideo src={staticFile(src)} startFrom={Math.round(startFrom * fps)} playbackRate={rate} muted style={{ width: 1920, height: 1080 }} />}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Callout({ at, x, y, children, tone = "dark" }: { at: number; x: number; y: number; children: React.ReactNode; tone?: "dark" | "light" | "accent" }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 160 } });
  const bg = tone === "dark" ? C.ink : tone === "accent" ? C.accent : "rgba(255,255,255,.92)";
  const fg = tone === "light" ? C.ink : "#fff";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${p})`, opacity: Math.min(1, p * 1.5), transformOrigin: "left center", background: bg, color: fg, borderRadius: 999, padding: "14px 26px", fontSize: 28, fontWeight: 600, display: "flex", alignItems: "center", gap: 12, boxShadow: "0 14px 34px rgba(26,22,56,.25)", whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
}

// Captions in short phrases, the spoken word lit, so the pitch reads with the sound off.
export function Captions({ words, offset }: { words: Word[]; offset: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (f - offset) / fps;
  if (!words.length || t < 0) return null;
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  // The voice's word marks carry no punctuation, so a pause in the speech marks the phrase break.
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (!next || cur.length >= 7 || next.s - w.e > 0.18) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  const idx = chunks.findIndex((c, i) => t < (chunks[i + 1]?.[0].s ?? c[c.length - 1].e + 0.6));
  if (idx < 0) return null;
  const chunk = chunks[idx];
  return (
    <div style={{ position: "absolute", bottom: 44, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: sans, background: "rgba(26,22,56,.84)", borderRadius: 18, padding: "14px 30px", fontSize: 38, fontWeight: 600, letterSpacing: -0.3, color: "rgba(255,255,255,.55)", display: "flex", gap: 11, boxShadow: "0 10px 30px rgba(26,22,56,.25)" }}>
        {chunk.map((w, i) => <span key={i} style={{ color: t >= w.s ? "#fff" : undefined }}>{w.w}</span>)}
      </div>
    </div>
  );
}

export function Logo({ src, h = 40 }: { src: string; h?: number }) {
  return <img src={staticFile(src)} style={{ height: h, width: "auto", objectFit: "contain" }} />;
}

export function Phone({ src, at = 0, label }: { src: string; at?: number; label: string }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 16 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
      <div style={{ width: 380, height: 676, borderRadius: 46, padding: 12, background: "#14112b", boxShadow: "0 40px 80px rgba(30,22,90,.3)" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 36, overflow: "hidden" }}>
          <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>
      <div style={{ fontFamily: mono, fontSize: 22, letterSpacing: 2, color: C.soft, textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}
