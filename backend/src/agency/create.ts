/** The creative step: a moment (trend or competitor post) plus a brand brief becomes a ready-to-post package. */
import { emit } from "../activity";
import { config } from "../config";
import { fetchPages } from "../integrations/keenable";
import { callStructured } from "../integrations/llm";
import { store } from "../store";
import type { Brand, ContentPackage, Evidence, MediaJob, Proposal, Signal, Trend } from "../types";
import { newId, now, truncate } from "../util";
import { startRender } from "./media";
import { CREATE_SYSTEM, createSchema } from "./prompts";

export type Moment =
  | { type: "trend"; trend: Trend; signals: Signal[]; angle?: string }
  | { type: "competitor_post"; post: Signal; mechanism?: string }
  | { type: "manual"; title: string; url?: string; text?: string };

function brief(brand: Brand): string {
  return [
    `Brand: ${brand.name} (${brand.website})`,
    `What it does: ${brand.oneLiner}`,
    `Audience: ${brand.audience}`,
    `Voice: ${brand.voice}`,
    `Keywords: ${brand.keywords.join(", ")}`,
    `Channels to write for: ${brand.channels.join(", ")}`,
  ].join("\n");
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
      origin: { type: "competitor_post", refId: m.post.id, url: m.post.url, title: m.post.title },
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
  const res = await callStructured<ContentPackage>({
    tier: "heavy",
    system: CREATE_SYSTEM,
    user: `${brief(brand)}\n\n${m.text}\n\nWrite the content package for ${brand.channels.join(", ")}.`,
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
    publications: [],
    createdAt: now(),
    updatedAt: now(),
  };
  await store().proposals.insert(proposal);
  await emit("proposal.ready", `New ${m.origin.type === "trend" ? "trend" : m.origin.type === "competitor_post" ? "competitor remix" : ""} proposal: "${truncate(content.hook, 90)}"`, {
    brandId: brand.id,
    data: { proposalId: proposal.id, model: `${res.provider}/${res.model}`, ms: res.ms },
  });
  // The cover image is cheap, so every draft gets one; the video waits for payment unless configured otherwise.
  void startRender(proposal.id, "image").catch((e) => console.warn("[create] image", (e as Error).message));
  if (config.video.renderOn === "proposal") void startRender(proposal.id, "video").catch((e) => console.warn("[create] video", (e as Error).message));
  return proposal;
}
