/**
 * Higgsfield (https://docs.higgsfield.ai): every model is `POST https://api.higgsfield.ai/<endpoint-id>` with a flat
 * JSON body and `Authorization: Key id:secret`. Jobs are async: poll `/requests/{id}/status` or receive a signed
 * webhook passed as `?hf_webhook=`. Output: `video.url` or `images[].url` (kept 7 days).
 */
import { config } from "../config";
import { fetchJson } from "../util";
import { verifyMonitorWebhook } from "./keenable";

export function higgsfieldConfigured(): boolean {
  return Boolean(config.video.higgsfieldCredentials);
}

export type HfStatus = "queued" | "in_progress" | "completed" | "failed" | "nsfw" | "canceled";

export interface HfSubmitted {
  status: HfStatus;
  request_id: string;
  status_url?: string;
}

export interface HfStatusResponse {
  request_id?: string;
  status: HfStatus;
  video?: { url?: string };
  images?: { url?: string }[];
  error?: string | null;
}

function headers(idempotencyKey?: string): Record<string, string> {
  return {
    Authorization: `Key ${config.video.higgsfieldCredentials}`,
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey.slice(0, 255) } : {}),
  };
}

export function submit(endpoint: string, body: Record<string, unknown>, opts: { webhookUrl?: string; idempotencyKey?: string } = {}): Promise<HfSubmitted> {
  const qs = opts.webhookUrl ? `?hf_webhook=${encodeURIComponent(opts.webhookUrl)}` : "";
  return fetchJson<HfSubmitted>(`${config.video.higgsfieldBaseUrl}/${endpoint.replace(/^\/+/, "")}${qs}`, {
    method: "POST",
    headers: headers(opts.idempotencyKey),
    body: JSON.stringify(body),
    timeoutMs: 30_000,
    label: `Higgsfield ${endpoint}`,
  });
}

export function status(requestId: string): Promise<HfStatusResponse> {
  return fetchJson<HfStatusResponse>(`${config.video.higgsfieldBaseUrl}/requests/${encodeURIComponent(requestId)}/status`, {
    headers: headers(),
    timeoutMs: 20_000,
    label: "Higgsfield status",
  });
}

export function estimate(endpoint: string, body: Record<string, unknown>): Promise<{ usd: string }> {
  return fetchJson<{ usd: string }>(`${config.video.higgsfieldBaseUrl}/estimate/${endpoint.replace(/^\/+/, "")}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body),
    timeoutMs: 20_000,
    label: "Higgsfield estimate",
  });
}

/** product.md "Content rules": no one's face, logo or words end up in a clip. */
export const NEGATIVE_PROMPT = "text, captions, subtitles, watermark, logo, brand marks, real celebrity, recognizable real person, distorted hands, blurry";

/**
 * Each model takes its own fields and rejects extras (`additionalProperties: false`), so the body is built per model.
 * Shapes and duration ranges are from the endpoint schemas on docs.higgsfield.ai, read 2026-12-03.
 */
export function videoBody(model: string, prompt: string, aspectRatio: string, seconds: number): Record<string, unknown> {
  const s = Math.round(seconds);
  if (model.startsWith("pixverse/")) {
    return {
      prompt: prompt.slice(0, 5000),
      duration: Math.max(1, Math.min(15, s)),
      resolution: config.video.videoResolution,
      aspect_ratio: aspectRatio,
      generate_audio: false,
      negative_prompt: NEGATIVE_PROMPT,
    };
  }
  if (model.startsWith("alibaba/wan-3.0")) {
    return { prompt, duration: Math.max(2, Math.min(30, s)), resolution: config.video.videoResolution, aspect_ratio: aspectRatio, generate_audio: false };
  }
  if (model.startsWith("kling-video/v2.5-turbo")) {
    return { prompt, duration: s > 7 ? 10 : 5, negative_prompt: NEGATIVE_PROMPT };
  }
  // Seedance 2.0 and the like: 4 s minimum.
  return { prompt, duration: Math.max(4, Math.min(15, s)), resolution: config.video.videoResolution, aspect_ratio: aspectRatio, generate_audio: false };
}

export function imageBody(prompt: string, aspectRatio: string): Record<string, unknown> {
  return { prompt, aspect_ratio: aspectRatio };
}

/** The output URL of a finished job, from a status response or a webhook payload. */
export function outputUrl(r: { video?: { url?: string }; images?: { url?: string }[]; payload?: { video?: { url?: string }; images?: { url?: string }[] } | null }): string | undefined {
  return r.video?.url ?? r.images?.[0]?.url ?? r.payload?.video?.url ?? r.payload?.images?.[0]?.url;
}

/** Deliveries follow Standard Webhooks, the same scheme as Keenable Monitors. */
export function verifyWebhook(raw: Buffer | string, h: { id?: string; timestamp?: string; signature?: string }): boolean {
  return verifyMonitorWebhook(raw, h, config.video.higgsfieldWebhookSecret);
}
