/** The creative step: a moment (trend or competitor post) plus a brand brief becomes a ready-to-post package. */
import { emit } from "../activity";
import { config } from "../config";
import { fetchPages } from "../integrations/keenable";
import { callStructured } from "../integrations/llm";
import { store } from "../store";
import { higgsfieldConfigured } from "../integrations/higgsfield";
import type { Brand, ContentPackage, Drop, Evidence, MediaJob, PostFormat, Proposal, Signal, Trend } from "../types";
import { NETWORK_LABEL } from "./platforms";
import { skeletonLines } from "./scan";
import { newId, now, truncate } from "../util";
import { startRender } from "./media";
import { DEFAULT_GUARDRAILS } from "./onboard";
import { CREATE_SYSTEM, createSchema } from "./prompts";

export type Moment =
  | { type: "trend"; trend: Trend; signals: Signal[]; angle?: string }
  | { type: "competitor_post"; post: Signal; mechanism?: string; trend?: Trend }
  | { type: "format"; trend: Trend; signals: Signal[]; format: PostFormat; angle?: string }
  | { type: "manual"; title: string; url?: string; text?: string };

const DROP_USE: Record<Drop["kind"], string> = {
  own_post: "One of the startup's own past posts: match its length and voice",
  demo: "The startup's demo: the second half of every short video, after the hook",
  brand: "The brand kit: colours and fonts for stills and cards",
  document: "A document with facts the drafts may state",
  liked_link: "A post the startup likes: borrow its format and hook only, never its footage, music or words",
  date: "A date that matters to the startup",
  note: "A rule from the startup",
};

/** The company layer plus everything the startup taught the agency: card, never list, decisions, drops. */
async function brief(brand: Brand): Promise<{ text: string; learnedFrom: string }> {
  const [learnings, drops] = await Promise.all([
    store().learnings.find({ brandId: brand.id }, { sort: "at", desc: true, limit: 8 }),
    store().drops.find({ brandId: brand.id }, { sort: "at", desc: true, limit: 10 }),
  ]);
  const lines = [
    `Brand: ${brand.name} (${brand.website})`,
    `What it does: ${brand.oneLiner}`,
    `Audience: ${brand.audience}`,
    `Voice: ${brand.voice}`,
    brand.team ? `Team: ${brand.team}` : "",
    `Keywords: ${brand.keywords.join(", ")}`,
    `Channels to write for: ${brand.channels.join(", ")}`,
    `NEVER (hard rules, obey every one):\n${(brand.guardrails ?? DEFAULT_GUARDRAILS).map((g) => `- ${g}`).join("\n")}`,
    learnings.length ? `What this startup taught us (newest first; follow it):\n${learnings.map((l) => `- ${l.text}`).join("\n")}` : "",
    drops.length ? `Material the startup gave us:\n${drops.map((d) => `- ${DROP_USE[d.kind]}: ${d.name}${d.detail ? ` (${truncate(d.detail, 300)})` : ""}`).join("\n")}` : "",
  ].filter(Boolean);
  const lesson = learnings.find((l) => l.from !== "seed") ?? learnings[0];
  return { text: lines.join("\n"), learnedFrom: lesson?.text ?? `Tone from your company card: ${brand.voice}.` };
}

const VIDEO_CHANNELS = ["instagram", "tiktok", "youtube"];

/** What a yes costs for this brand right now: the post, plus the video when one will be rendered. */
export function packPrice(brand: Brand): number {
  const video = brand.channels.some((c) => VIDEO_CHANNELS.includes(c)) && higgsfieldConfigured();
  return config.pricing.postCredits + (video ? config.pricing.videoCredits : 0);
}

function evidenceOf(signals: Signal[]): Evidence[] {
  return signals.slice(0, 8).map((s) => ({ title: s.title, url: s.url, host: s.host, publishedAt: s.publishedAt, note: truncate(s.snippet, 200) }));
}

/**
 * Fill the video settings when the model left them out (Verda's writer did on 2026-12-03): the cover image prompt is a
 * fair stand-in for the clip, and the duration is clamped to what Seedance accepts.
 */
export function normalizePackage(data: unknown): ContentPackage {
  const c = data as ContentPackage;
  const v: Partial<ContentPackage["video"]> = c.video ?? {};
  const prompt = v.prompt?.trim() || c.imagePrompt?.trim() || "";
  const aspectRatio = v.aspectRatio && ["9:16", "16:9", "1:1"].includes(v.aspectRatio) ? v.aspectRatio : "9:16";
  const durationSeconds = Math.max(4, Math.min(15, Math.round(Number(v.durationSeconds) || 5)));
  return { ...c, imagePrompt: c.imagePrompt?.trim() || prompt, video: { prompt, aspectRatio, durationSeconds } };
}

/** Validation the model is asked to fix rather than us silently trimming. */
export function checkPackage(data: unknown, channels: string[]): string | null {
  const c = normalizePackage(data);
  if (!c.hook?.trim()) return "hook is empty";
  if (!c.video.prompt) return "video.prompt and imagePrompt are both empty";
  for (const ch of channels) if (!(c as unknown as Record<string, unknown>)[ch]) return `missing the ${ch} section`;
  if (c.x && c.x.post.length > 280) return `x.post is ${c.x.post.length} characters; the limit is 280`;
  const long = c.x?.thread?.find((t) => t.length > 280);
  if (long) return `an x.thread post is ${long.length} characters; each must be under 280`;
  return null;
}

async function momentText(m: Moment): Promise<{ title: string; text: string; evidence: Evidence[]; origin: Proposal["origin"] }> {
  if (m.type === "trend") {
    const lines = m.signals.slice(0, 10).map((s) => `- [${s.platform} | ${s.host} | ${s.publishedAt ?? s.observedAt}] ${s.title}: ${truncate(s.snippet, 300)}`);
    return {
      title: m.trend.topic,
      text: `TREND: ${m.trend.topic}\n${m.trend.summary}\nSeen on ${m.trend.hosts.length} independent sites (${m.trend.platforms.join(", ")}).\n${
        m.angle ? `Suggested angle: ${m.angle}\n` : ""
      }Evidence:\n${lines.join("\n")}`,
      evidence: evidenceOf(m.signals),
      origin: { type: "trend", refId: m.trend.id, title: m.trend.topic },
    };
  }
  if (m.type === "format") {
    const f = m.format;
    const examples = [...m.signals]
      .sort((a, b) => (b.viralScore ?? 0) - (a.viralScore ?? 0))
      .slice(0, 4)
      .map((s) => `- [${s.platform} | ${s.engagement ? JSON.stringify(s.engagement) : "counts not shown"}] ${s.title}: ${truncate(s.snippet, 280)}`);
    const title = `${NETWORK_LABEL[f.network]} format: ${f.name}`;
    const lines = [
      `VIRAL FORMAT on ${NETWORK_LABEL[f.network]}: "${f.name}", used by ${m.signals.length} post${m.signals.length === 1 ? "" : "s"} that are taking off right now.`,
      `Why it works: ${f.why}`,
      `Hook pattern: ${f.hook}`,
      `Skeleton (follow it line by line for ${NETWORK_LABEL[f.network]}):`,
      ...skeletonLines(f.skeleton).map((l, i) => `${i + 1}. ${l}`),
      m.angle ? `Suggested angle for this brand: ${m.angle}` : "",
      "Example posts in this format (study the shape; never reuse their words, claims, footage or music):",
      ...examples,
    ];
    return {
      title,
      text: lines.filter(Boolean).join("\n"),
      evidence: evidenceOf(m.signals),
      origin: { type: "trend", refId: m.trend.id, url: m.signals[0]?.url, title },
    };
  }
  if (m.type === "competitor_post") {
    let body = m.post.snippet;
    try {
      const [page] = await fetchPages([m.post.url], { maxChars: 4000 });
      if (page?.content && !page.error && page.content.length > body.length) body = page.content;
    } catch {
      /* the snippet is enough to work from */
    }
    return {
      title: m.post.title,
      text: `COMPETITOR POST that is taking off (competitor: ${m.post.competitor ?? "unknown"}, network: ${m.post.platform}, published ${
        m.post.publishedAt ?? "recently"
      }).\n${m.mechanism ? `Why it works: ${m.mechanism}\n` : ""}Make the brand's own version: same mechanism, the brand's own story and words.\n---\n${truncate(body, 4000)}`,
      evidence: evidenceOf([m.post]),
      origin: { type: "competitor_post", refId: m.trend?.id ?? m.post.id, url: m.post.url, title: m.post.title },
    };
  }
  let text = m.text ?? "";
  if (m.url && !text) {
    const [page] = await fetchPages([m.url], { maxChars: 5000 }).catch(() => []);
    text = page?.content ?? "";
  }
  return {
    title: m.title,
    text: `MOMENT the startup asked us to respond to: ${m.title}\n${m.url ? `Source: ${m.url}\n` : ""}${truncate(text, 5000)}`,
    evidence: m.url ? [{ title: m.title, url: m.url, host: new URL(m.url).hostname }] : [],
    origin: { type: "manual", url: m.url, title: m.title },
  };
}

export async function createProposal(brand: Brand, moment: Moment): Promise<Proposal> {
  const m = await momentText(moment);
  const b = await brief(brand);
  const trend = moment.type === "manual" ? undefined : moment.trend;
  const say = (agent: "Writer" | "Video" | "Publisher", kind: "make" | "think" | "ready", action: string, note: string) =>
    emit(`pack.${agent.toLowerCase()}`, note, { brandId: brand.id, agent, kind, action, trendId: trend?.id });
  const angle =
    moment.type === "trend" || moment.type === "format" ? moment.angle ?? m.title : moment.type === "competitor_post" ? moment.mechanism ?? m.title : m.title;
  await say(
    "Writer",
    "make",
    moment.type === "format" ? `Writing it in the ${NETWORK_LABEL[moment.format.network]} format` : "Writing the pack",
    moment.type === "format" ? `Same structure as the viral posts, all new words. ${truncate(angle, 120)}` : `Angle: ${truncate(angle, 160)}`,
  );
  const res = await callStructured<ContentPackage>({
    tier: "heavy",
    system: CREATE_SYSTEM,
    user: `${b.text}\n\n${m.text}\n\nWrite the content package for ${brand.channels.join(", ")}.`,
    toolName: "submit_content",
    toolDescription: "Submit the ready-to-post content package",
    schema: createSchema(brand.channels),
    maxTokens: 6000,
    validate: (d) => checkPackage(d, brand.channels),
  });
  const content = normalizePackage(res.data);
  const media: MediaJob[] = [
    { provider: "higgsfield", kind: "image", status: "not_started", prompt: content.imagePrompt || content.video.prompt, updatedAt: now() },
    { provider: "higgsfield", kind: "video", status: "not_started", prompt: content.video.prompt, updatedAt: now() },
  ];
  const proposal: Proposal = {
    id: newId("prop"),
    brandId: brand.id,
    origin: m.origin,
    content,
    evidence: m.evidence,
    media,
    status: "ready",
    score: trend?.score,
    priceCredits: packPrice(brand),
    learnedFrom: b.learnedFrom,
    publications: [],
    createdAt: now(),
    updatedAt: now(),
  };
  await say("Writer", "think", "Checking your never list", `Kept: ${(brand.guardrails ?? DEFAULT_GUARDRAILS).join(" · ")}.`);
  // "Act now" packs (product.md: 80 and over) render their clip straight away, so the yes is on a finished video.
  const actNow = (trend?.score ?? 0) >= config.video.autoVideoScore;
  const videoFirst = brand.videoTiming === "first" || config.video.renderOn === "proposal" || actNow;
  await say(
    "Video",
    "make",
    "Planning the short video",
    videoFirst ? "Making it now, before you see the pack. No real faces or voices." : "Storyboard and a still only. The clip is made after your yes.",
  );
  await store().proposals.insert(proposal);
  await emit("proposal.ready", `Pack ready: "${truncate(content.hook, 90)}". Nothing is posted or charged until you accept.`, {
    brandId: brand.id,
    agent: "Publisher",
    kind: "ready",
    action: "Waiting for your yes",
    trendId: trend?.id,
    score: trend?.score,
    data: { proposalId: proposal.id, model: `${res.provider}/${res.model}`, ms: res.ms },
  });
  // The cover image is cheap, so every draft gets one; the video waits for payment unless the startup chose "first" (D-011).
  void startRender(proposal.id, "image").catch((e) => console.warn("[create] image", (e as Error).message));
  if (videoFirst) void startRender(proposal.id, "video").catch((e) => console.warn("[create] video", (e as Error).message));
  return proposal;
}
