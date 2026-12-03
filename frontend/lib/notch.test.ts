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
    expect(s.headline).toMatch(/^All quiet · last check \d\d:\d\d$/);
    expect(s.subline).toBe("Watching 1 thing for CREEM");
  });
  const reasons = [{ text: "on your topic", ok: true }, { text: "4 sources agree", ok: true }, { text: "your audience asks", ok: true }];
  const opened = ev("decision_opened", { id: "d1", agent: "Verifier", verdict: "make", event: trend.title, score: 87, reasons, angle: "Agents buy. You set the limit." });
  it("is decision while a found event waits for Make a video or Skip", () => {
    const s = notchState({ ...base, watches: [watch], activity: [opened] }, 0);
    expect(s.phase).toBe("decision");
    expect(s.subline).toBe("Confidence 87% · needs 80");
    expect(s.reason).toEqual({ eventId: "d1", event: trend.title, score: 87, threshold: 80, angle: "Agents buy. You set the limit.", reasons, awaiting: true });
    expect(notchState({ ...base, watches: [watch], activity: [{ ...opened, auto: true }] }, 0).reason?.awaiting).toBe(false);
  });
  it("shows nothing for an event below the threshold, and leaves the decision once answered", () => {
    const watching = [ev("monitor_created", { watchId: "m-polar" }), ev("monitor_checked", { watchId: "m-polar" })];
    expect(notchState({ ...base, watches: [watch], activity: [...watching, { ...opened, verdict: "skip", score: 31 }] }, 0).phase).toBe("watching");
    expect(notchState({ ...base, watches: [watch], activity: [...watching, opened, ev("decision_resolved", { findingId: "d1", verdict: "skip" })] }, 0).phase).toBe("watching");
  });
  it("is ask_channels after the website, and carries each channel's weekly limit", () => {
    const s = notchState({ ...base, mode: { ...mode, channels: [], cadence: { linkedin: 3 } }, activity: [ev("ask_opened", { agent: "Writer", note: "channels" })] }, 0);
    expect(s.phase).toBe("ask_channels");
    expect(s.headline).toBe("Where should videos go?");
    expect(s.channels.map((c) => [c.id, c.picked, c.perWeek])).toEqual([["linkedin", false, 3], ["x", false, 1], ["instagram", false, 1], ["youtube", false, 1]]);
  });
  it("is generating, then ready, with the video", () => {
    expect(notchState({ ...base, trends: [trend], proposals: [draft("rendering")] }, 0).phase).toBe("generating");
    const r = notchState({ ...base, trends: [trend], proposals: [draft("ready")] }, 0);
    expect(r.phase).toBe("ready");
    expect(r.video).toEqual({ id: "p-t", thumbUrl: null, durationSec: null });
  });
  it("is posted for a while after a post, then rests on watching; a used-up channel says next week", () => {
    const posted = ev("make", { agent: "Publisher", action: "Posted on LinkedIn" });
    const input = { ...base, watches: [watch], trends: [trend], proposals: [draft("ready", "published")], activity: [ev("monitor_checked", { watchId: "m-polar" }), posted] };
    const s = notchState(input, 0, Date.parse(at) + 1000);
    expect(s.phase).toBe("posted");
    expect(s.headline).toBe(`Posted: ${trend.title}`);
    expect(s.subline).toBe("Live on LinkedIn · score 87");
    expect(s.channels.slice(0, 2).map((c) => [c.id, c.state, c.usedThisWeek])).toEqual([["linkedin", "posted", 1], ["x", "waiting", 0]]);
    expect(notchState(input, 0, Date.parse(at) + 60_000).phase).toBe("watching");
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
  it("passes the flow's buttons and presenter controls through", () => {
    expect(applyCommand({ kind: "make", eventId: "d1" }, [])).toEqual({ do: "decide", make: true, eventId: "d1" });
    expect(applyCommand({ kind: "skip" }, [])).toEqual({ do: "decide", make: false, eventId: undefined });
    expect(applyCommand({ kind: "simulate", what: "event" }, [])).toEqual({ do: "simulate", what: "event" });
    expect(applyCommand({ kind: "mode", mode: "review" }, [])).toEqual({ do: "mode", mode: "approve" });
    expect(applyCommand({ kind: "channels", picked: [] }, [])).toBeNull();
    expect(applyCommand({ kind: "takedown", videoId: "p-t" }, [draft("ready", "published")])).toEqual({ do: "takedown", id: "p-t" });
    expect(applyCommand({ kind: "takedown", videoId: "p-t" }, [draft("ready")])).toBeNull();
  });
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
