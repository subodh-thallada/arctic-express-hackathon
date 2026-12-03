/**
 * The trend rule is ours, not a model's (product.md step 3): a topic is real when enough independent hosts
 * report it inside the window, or when two do and one of the posts is already viral. Clustering assigns the
 * topic labels; this file only counts.
 */
import type { Platform, Signal } from "../types";

export interface TopicVerdict {
  status: "emerging" | "confirmed";
  signals: Signal[];
  hosts: string[];
  platforms: Platform[];
  velocity: number;
  firstSeen: string;
  lastSeen: string;
}

export function groupByTopic(signals: Signal[]): Map<string, Signal[]> {
  const out = new Map<string, Signal[]>();
  for (const s of signals) {
    if (!s.topic) continue;
    const list = out.get(s.topic) ?? [];
    list.push(s);
    out.set(s.topic, list);
  }
  return out;
}

function timeOf(s: Signal): number {
  return Date.parse(s.publishedAt ?? s.observedAt) || Date.parse(s.observedAt);
}

export function evaluateTopic(
  signals: Signal[],
  now: Date,
  opts: { minSources: number; windowHours: number; viralThreshold: number },
): TopicVerdict {
  const cutoff = now.getTime() - opts.windowHours * 3.6e6;
  const inWindow = signals.filter((s) => timeOf(s) >= cutoff);
  const hosts = [...new Set(inWindow.map((s) => s.host).filter(Boolean))];
  const platforms = [...new Set(inWindow.map((s) => s.platform))];
  const anyViral = inWindow.some((s) => (s.viralScore ?? 0) >= opts.viralThreshold);
  const confirmed = hosts.length >= opts.minSources || (hosts.length >= 2 && anyViral);
  const times = inWindow.map(timeOf).filter(Number.isFinite);
  const first = times.length ? Math.min(...times) : now.getTime();
  const last = times.length ? Math.max(...times) : now.getTime();
  return {
    status: confirmed ? "confirmed" : "emerging",
    signals: inWindow,
    hosts,
    platforms,
    velocity: hosts.length / (opts.windowHours / 24),
    firstSeen: new Date(first).toISOString(),
    lastSeen: new Date(last).toISOString(),
  };
}
