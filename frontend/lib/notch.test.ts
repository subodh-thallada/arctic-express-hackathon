import { describe, expect, it } from "vitest";
import type { ActivityEvent, Company, Knowledge, Mode, Proposal, Trend, Watch } from "./api";
import { applyCommand, notchState, type NotchInput } from "./notch";

const company: Company = { url: "https://www.creem.io", name: "CREEM", sells: "", audience: "", tone: "", team: "", competitors: [] };
const mode: Mode = { mode: "approve", dailyBudget: 2, channels: ["linkedin", "x"], paused: false };
const at = "2026-12-03T12:41:00Z";
const ev = (kind: ActivityEvent["kind"], extra: Partial<ActivityEvent> = {}): ActivityEvent => ({ id: Math.random().toString(36), agent: "Keenable", kind, action: "", note: "", at, ...extra });
const base: NotchInput = { company, watches: [], trends: [], proposals: [], activity: [], knowledge: [], mode };
const watch: Watch = { id: "m-polar", label: "polar.sh changelog", kind: "site", target: "https://polar.sh/docs/changelog/recent", on: true };
const insight: Knowledge = { id: "k-polar", kind: "finding", text: "Polar shipped usage billing", origin: "kairos", mark: "globe", fresh: "2d" };
const trend: Trend = { id: "t", title: "Agents start paying at checkout", kind: "topic", score: 87, why: "Four sources agree.", status: "proposed", sources: [], proposalId: "p-t", updatedAt: at };
const draft = (state: "rendering" | "ready", status: Proposal["status"] = "draft"): Proposal => ({
  id: "p-t", trendId: "t", title: trend.title, why: "", score: 87, sources: [], priceCredits: 1, status, createdAt: at,
  drafts: { tiktok: { text: "", video: { url: null, label: "", state } } }, published: status === "published" ? [{ channel: "linkedin", link: "" }] : undefined,
});

describe("notchState", () => {
  it("is idle before a website is in", () => expect(notchState(null, 0).phase).toBe("idle"));
  it("names the company by its domain", () => expect(notchState(base, 0).company).toEqual({ name: "CREEM", domain: "creem.io", logoUrl: "/brand/creem.svg" }));
  it("is research while a Keenable call is open, and leads with the newest insight", () => {
    const s = notchState({ ...base, knowledge: [insight], activity: [ev("research_fetch", { findingId: "c1", note: "polar.sh/docs/changelog" })] }, 0);
    expect(s.phase).toBe("research");
    expect(s.headline).toBe("Polar shipped usage billing.");
    expect(s.subline).toBe("Keenable is reading polar.sh/docs/changelog");
  });
  it("is monitors while a Monitor has not checked yet", () => {
    const s = notchState({ ...base, watches: [watch], activity: [ev("monitor_created", { watchId: "m-polar" })] }, 0);
    expect(s.phase).toBe("monitors");
    expect(s.sources).toEqual([{ name: "polar.sh changelog", logoUrl: null }]);
  });
  it("is watching once every Monitor checked, with the last check", () => {
    const s = notchState({ ...base, watches: [watch], activity: [ev("monitor_created", { watchId: "m-polar" }), ev("monitor_checked", { watchId: "m-polar" })] }, 0);
    expect(s.phase).toBe("watching");
    expect(s.headline).toBe("Watching 1 thing for CREEM");
    expect(s.subline).toMatch(/^last check \d\d:\d\d · nothing new$/);
  });
  it("is decision when a trend crosses the threshold and no video exists yet", () => {
    const s = notchState({ ...base, watches: [watch], trends: [trend] }, 0);
    expect(s.phase).toBe("decision");
    expect(s.subline).toBe("Score 87 · starting a video");
    expect(s.reason).toEqual({ event: trend.title, score: 87, threshold: 80, angle: "Four sources agree." });
  });
  it("is generating, then ready, with the video", () => {
    expect(notchState({ ...base, trends: [trend], proposals: [draft("rendering")] }, 0).phase).toBe("generating");
    const r = notchState({ ...base, trends: [trend], proposals: [draft("ready")] }, 0);
    expect(r.phase).toBe("ready");
    expect(r.video).toEqual({ id: "p-t", thumbUrl: null, durationSec: null });
  });
  it("is posted after a yes, with each channel's state", () => {
    const s = notchState({ ...base, trends: [trend], proposals: [draft("ready", "published")] }, 0);
    expect(s.phase).toBe("posted");
    expect(s.channels).toEqual([{ name: "LinkedIn", state: "posted" }, { name: "X", state: "waiting" }]);
  });
  it("is ask_context while Kairos waits for a file", () => {
    const s = notchState({ ...base, knowledge: [insight], activity: [ev("ask_opened", { agent: "Writer", note: "context" })] }, 0);
    expect(s.phase).toBe("ask_context");
    expect(s.headline).toBe("Any file to add?");
    expect(notchState({ ...base, activity: [ev("ask_opened", { agent: "Writer" }), ev("ask_resolved", { agent: "Writer" })] }, 0).phase).not.toBe("ask_context");
  });
  it("says review or autopilot", () => expect(notchState({ ...base, mode: { ...mode, mode: "autopilot" } }, 0).mode).toBe("autopilot"));
  it("carries the sequence number it is given", () => expect(notchState(base, 7).seq).toBe(7));
});

describe("applyCommand", () => {
  it("approves and rejects only the video waiting for a yes", () => {
    expect(applyCommand({ kind: "approve", videoId: "p-t" }, [draft("ready")])).toEqual({ do: "accept", id: "p-t" });
    expect(applyCommand({ kind: "reject", videoId: "p-t", reason: "Off brand" }, [draft("ready")])).toEqual({ do: "reject", id: "p-t", reason: "Off brand" });
    expect(applyCommand({ kind: "approve", videoId: "nope" }, [draft("ready")])).toBeNull();
    expect(applyCommand({ kind: "approve", videoId: "p-t" }, [draft("ready", "published")])).toBeNull();
  });
  it("starts from a website and moves past the question", () => {
    expect(applyCommand({ kind: "start", url: "creem.io" }, [])).toEqual({ do: "start", url: "creem.io" });
    expect(applyCommand({ kind: "continue" }, [])).toEqual({ do: "continue" });
  });
  it("turns a context file into a Company row", () =>
    expect(applyCommand({ kind: "context", name: "brand-voice.md", text: "# Plain and dry\nmore" }, [])).toEqual({ do: "drop", name: "brand-voice.md", detail: "Plain and dry" }));
});
