// Adapted from the team's earlier project many-minions (owner's permission).

import { useId, type CSSProperties } from "react";
import styles from "./AgentMascot.module.css";
import { AGENTS, AGENT_FIGURES, AGENT_LOOKS, AGENT_TIMING, FOOT, VIEW_BOX, round, type AgentName } from "./toyGeometry";

export type { AgentName } from "./toyGeometry";
export { AGENTS } from "./toyGeometry";

/*
 * No "use client" and no effects: all motion is CSS keyed off `data-working`, so the mascot renders
 * the same on the server as in the browser and never touches `window`. The earlier project drove a
 * frame loop with pointer-following eyes; that needed a client island per character for a glance
 * nobody asked for here, so it was left behind.
 */
export function AgentMascot({
  agent,
  working,
  size = 28,
  title,
}: {
  agent: AgentName;
  working: boolean;
  size?: number;
  title?: string;
}) {
  /* Gradient ids must be unique per svg: several mascots share one document, and a gradient whose
     stops read the character's colour has to be the one declared inside that character. */
  const prefix = `mascot-${useId().replace(/[^a-zA-Z0-9_-]/gu, "")}`;
  const figure = AGENT_FIGURES[agent];
  const look = AGENT_LOOKS[agent];
  const timing = AGENT_TIMING[agent];
  const id = (part: string) => `${prefix}-${part}`;
  const style = {
    "--mascot-fill": look.colour,
    "--mascot-bob": `${String(timing.bob)}s`,
    "--mascot-blink": `${String(timing.blink)}s`,
    "--mascot-delay": `${String(timing.delay)}s`,
  } as CSSProperties;
  return (
    <svg
      aria-label={agent}
      className={styles.mascot}
      data-agent={agent}
      data-working={working ? "" : undefined}
      height={size}
      role="img"
      style={style}
      viewBox={VIEW_BOX}
      width={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      {title === undefined ? null : <title>{title}</title>}
      <defs>
        <radialGradient cx="0.36" cy="0.3" fx="0.28" fy="0.2" id={id("fill")} r="0.82">
          <stop className={styles.lit} offset="0" />
          <stop className={styles.tone} offset="0.38" />
          <stop className={styles.turn} offset="0.8" />
          <stop className={styles.rim} offset="1" />
        </radialGradient>
        {/* Light wrapping round the far edge: nothing across the lit side, a pale band at the lower right. */}
        <radialGradient cx="0.34" cy="0.28" id={id("rim")} r="0.86">
          <stop className={styles.rimLight} offset="0" stopOpacity="0" />
          <stop className={styles.rimLight} offset="0.8" stopOpacity="0" />
          <stop className={styles.rimLight} offset="0.95" stopOpacity="0.3" />
          <stop className={styles.rimLight} offset="1" stopOpacity="0.1" />
        </radialGradient>
        <radialGradient id={id("gloss")}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.78" />
          <stop offset="0.64" stopColor="#fff" stopOpacity="0.24" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient cx="0.4" cy="0.34" id={id("eye")} r="0.75">
          <stop offset="0" stopColor="#3b3f52" />
          <stop offset="0.55" stopColor="#141722" />
          <stop offset="1" stopColor="#05060a" />
        </radialGradient>
        <radialGradient id={id("floor")}>
          <stop offset="0" stopColor="#0b1020" stopOpacity="0.34" />
          <stop offset="0.5" stopColor="#0b1020" stopOpacity="0.18" />
          <stop offset="1" stopColor="#0b1020" stopOpacity="0" />
        </radialGradient>
        {/* A clip rather than a blur keeps the side face and highlight on the body with crisp edges. */}
        <clipPath id={id("clip")}>
          <path d={figure.body} />
        </clipPath>
      </defs>
      {/* Outside the body group so it stays on the floor while the body bobs above it. */}
      <ellipse
        className={styles.shadow}
        cx={figure.footprint.cx}
        cy={FOOT}
        fill={`url(#${id("floor")})`}
        rx={figure.footprint.rx}
        ry={3.5}
      />
      <g className={styles.body}>
        <path className={styles.outline} d={figure.body} style={{ fill: `url(#${id("fill")})` }} />
        <g clipPath={`url(#${id("clip")})`}>
          {figure.facet === null ? null : (
            <path className={figure.facet.tone === "deep" ? styles.facetDeep : styles.facetPale} d={figure.facet.d} />
          )}
          <path d={figure.body} style={{ fill: `url(#${id("rim")})` }} />
          <ellipse
            cx={figure.gloss.x}
            cy={figure.gloss.y}
            fill={`url(#${id("gloss")})`}
            rx={figure.gloss.rx}
            ry={figure.gloss.ry}
            transform={`rotate(-24 ${String(figure.gloss.x)} ${String(figure.gloss.y)})`}
          />
        </g>
        <g className={styles.eyes}>
          {figure.eyes.map((eye) => (
            <g key={`${String(eye.x)}:${String(eye.y)}`}>
              <ellipse cx={eye.x} cy={eye.y} rx={eye.rx} ry={eye.ry} style={{ fill: `url(#${id("eye")})` }} />
              <ellipse
                className={styles.catch}
                cx={round(eye.x - eye.rx * 0.3)}
                cy={round(eye.y - eye.ry * 0.36)}
                rx={round(eye.rx * 0.38)}
                ry={round(eye.ry * 0.3)}
              />
            </g>
          ))}
        </g>
        {/* Brows and mouth stay open through a blink; only the eyes close. */}
        <g className={styles.ink} strokeWidth={figure.face.ink}>
          {figure.face.brows.map((brow) => (
            <line key={`${String(brow.x1)}:${String(brow.y1)}`} {...brow} />
          ))}
          <line {...figure.face.mouth} />
        </g>
      </g>
    </svg>
  );
}

/** The five in pipeline order, for above the Start headline. */
export function AgentCast({
  working = {},
  size = 40,
}: {
  working?: Partial<Record<AgentName, boolean>>;
  size?: number;
}) {
  return (
    <div className={styles.cast} role="group" aria-label="Agents">
      {AGENTS.map((agent) => (
        <AgentMascot agent={agent} key={agent} size={size} working={working[agent] === true} />
      ))}
    </div>
  );
}
