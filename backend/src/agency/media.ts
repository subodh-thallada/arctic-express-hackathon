/**
 * Images and videos through Higgsfield. Every video prompt is screened by Creem's moderation API first (Creem requires
 * it for gen-AI video products); a denied prompt never reaches the model. Results arrive by webhook or by polling.
 */
import { emit } from "../activity";
import { config } from "../config";
import * as creem from "../integrations/creem";
import * as hf from "../integrations/higgsfield";
import { store } from "../store";
import type { MediaJob, Proposal } from "../types";
import { now } from "../util";

function aspectForImage(r: string): string {
  return ["9:16", "16:9", "1:1"].includes(r) ? r : "1:1";
}

async function saveMedia(proposalId: string, kind: MediaJob["kind"], patch: Partial<MediaJob>): Promise<Proposal | null> {
  const p = await store().proposals.get(proposalId);
  if (!p) return null;
  const media = p.media.map((m) => (m.kind === kind ? { ...m, ...patch, updatedAt: now() } : m));
  return store().proposals.update(p.id, { media, updatedAt: now() });
}

export async function moderate(proposal: Proposal, kind: MediaJob["kind"]): Promise<MediaJob> {
  const job = proposal.media.find((m) => m.kind === kind)!;
  if (job.moderation || !creem.creemConfigured()) return job;
  const r = await creem.moderatePrompt(job.prompt, `${proposal.id}:${kind}`);
  const patch: Partial<MediaJob> = { moderation: r.decision, moderationId: r.id };
  if (r.decision === "deny") Object.assign(patch, { status: "failed", error: "prompt refused by moderation" });
  await saveMedia(proposal.id, kind, patch);
  return { ...job, ...patch };
}

const slotKey = () => `video_slots:${new Date().toISOString().slice(0, 10)}`;

/** Count a clip against today's cap; false when the cap is reached. */
export async function takeVideoSlot(): Promise<boolean> {
  const used = Number((await store().settings.get(slotKey()))?.value ?? 0);
  if (used >= config.video.dailyVideoCap) return false;
  await store().settings.upsert({ id: slotKey(), value: used + 1 });
  return true;
}

async function releaseVideoSlot(): Promise<void> {
  const used = Number((await store().settings.get(slotKey()))?.value ?? 0);
  await store().settings.upsert({ id: slotKey(), value: Math.max(0, used - 1) });
}

export async function videoSlotsLeft(): Promise<number> {
  return Math.max(0, config.video.dailyVideoCap - Number((await store().settings.get(slotKey()))?.value ?? 0));
}

/** Submit one render. Idempotent per proposal and kind, so a retry never pays for a second clip. */
export async function startRender(proposalId: string, kind: MediaJob["kind"]): Promise<void> {
  const p = await store().proposals.get(proposalId);
  if (!p) return;
  const job = p.media.find((m) => m.kind === kind);
  if (!job || ["queued", "running", "completed"].includes(job.status)) return;
  if (!hf.higgsfieldConfigured()) {
    await saveMedia(p.id, kind, { status: "skipped", error: "HF_KEY not set: add a Higgsfield key to render" });
    return;
  }
  const screened = await moderate(p, kind);
  if (screened.status === "failed") {
    await emit("media.blocked", `${kind} prompt refused by moderation`, { brandId: p.brandId, data: { proposalId: p.id } });
    return;
  }
  if (kind === "video" && !(await takeVideoSlot())) {
    await saveMedia(p.id, kind, { status: "skipped", error: `Today's video budget (${config.video.dailyVideoCap} clips) is used up; the script stays ready` });
    await emit("media.capped", `Today's ${config.video.dailyVideoCap} clips are made; this one keeps its script and storyboard.`, {
      brandId: p.brandId, agent: "Video", kind: "think", action: "Video budget reached", trendId: p.origin.refId,
    });
    return;
  }
  const endpoint = kind === "video" ? config.video.higgsfieldVideoModel : config.video.higgsfieldImageModel;
  // Clips stay short on purpose: a quick demo clip, not a film (the user's spending instruction, 2026-12-03).
  const seconds = Math.min(p.content.video.durationSeconds || config.video.videoSeconds, config.video.videoSeconds);
  const body = kind === "video" ? hf.videoBody(endpoint, job.prompt, p.content.video.aspectRatio, seconds) : hf.imageBody(job.prompt, aspectForImage(p.content.video.aspectRatio));
  const webhookUrl = config.publicBaseUrl ? `${config.publicBaseUrl}/api/webhooks/higgsfield` : undefined;
  try {
    const r = await hf.submit(endpoint, body, { webhookUrl, idempotencyKey: `${p.id}-${kind}` });
    await saveMedia(p.id, kind, { status: "queued", jobId: r.request_id, model: endpoint, provider: "higgsfield", error: undefined });
    await emit("media.started", kind === "video" ? `${seconds} s vertical clip on ${endpoint.split("/").slice(0, 2).join(" ")}, from the pack's video prompt.` : "Cover still for the pack.", {
      brandId: p.brandId,
      agent: "Video",
      kind: "make",
      action: kind === "video" ? "Generating the video" : "Making the cover",
      trendId: p.origin.refId,
      data: { proposalId: p.id, requestId: r.request_id },
    });
  } catch (err) {
    if (kind === "video") await releaseVideoSlot();
    await saveMedia(p.id, kind, { status: "failed", error: (err as Error).message.slice(0, 300) });
    await emit("media.failed", `${kind} render failed to start: ${(err as Error).message.slice(0, 120)}`, { brandId: p.brandId });
  }
}

export type MediaOutcome = { proposal: Proposal; kind: MediaJob["kind"]; status: MediaJob["status"] };

/** Apply a Higgsfield status (from polling or a webhook) to the proposal that owns the request id. */
export async function applyResult(requestId: string, r: { status: hf.HfStatus; error?: string | null } & Parameters<typeof hf.outputUrl>[0]): Promise<MediaOutcome | null> {
  const candidates = await store().proposals.find({}, { sort: "createdAt", desc: true, limit: 500 });
  const p = candidates.find((x) => x.media.some((m) => m.jobId === requestId));
  if (!p) return null;
  const job = p.media.find((m) => m.jobId === requestId)!;
  let status: MediaJob["status"] = job.status;
  const patch: Partial<MediaJob> = {};
  if (r.status === "completed") {
    status = "completed";
    patch.url = hf.outputUrl(r);
  } else if (r.status === "failed" || r.status === "nsfw" || r.status === "canceled") {
    status = "failed";
    patch.error = r.error || r.status;
  } else if (r.status === "in_progress") status = "running";
  else status = "queued";
  if (status === job.status && !patch.url) return { proposal: p, kind: job.kind, status };
  const updated = (await saveMedia(p.id, job.kind, { ...patch, status }))!;
  if (status === "completed") await emit("media.ready", `${job.kind} ready`, { brandId: p.brandId, data: { proposalId: p.id, url: patch.url } });
  if (status === "failed") await emit("media.failed", `${job.kind} failed: ${patch.error}`, { brandId: p.brandId, data: { proposalId: p.id } });
  return { proposal: updated, kind: job.kind, status };
}

/** Poll every unfinished render (the webhook path makes this a backstop). */
export async function pollRenders(): Promise<MediaOutcome[]> {
  if (!hf.higgsfieldConfigured()) return [];
  const open = (await store().proposals.find({}, { sort: "createdAt", desc: true, limit: 300 })).filter((p) =>
    p.media.some((m) => m.jobId && (m.status === "queued" || m.status === "running")),
  );
  const out: MediaOutcome[] = [];
  for (const p of open) {
    for (const m of p.media.filter((x) => x.jobId && (x.status === "queued" || x.status === "running"))) {
      try {
        const r = await hf.status(m.jobId!);
        const res = await applyResult(m.jobId!, r);
        if (res) out.push(res);
      } catch (err) {
        console.warn("[media] poll failed", (err as Error).message);
      }
    }
  }
  return out;
}
