/**
 * Distribution. With an Upload-Post key the agency posts directly; without one it hands the startup share links
 * that open each network's composer prefilled (no API approval needed), plus the media file and caption to copy.
 */
import { config } from "../config";
import type { Channel } from "../types";
import { fetchJson } from "../util";

export function uploadPostConfigured(): boolean {
  return Boolean(config.publish.uploadPostKey);
}

/** Share URLs that need no API. X's intent is documented; LinkedIn's prefilled-text feed URL is not (it may drop text). */
export function intentUrl(channel: Channel, text: string, link?: string): string | undefined {
  switch (channel) {
    case "x": {
      const p = new URLSearchParams({ text });
      if (link) p.set("url", link);
      return `https://x.com/intent/tweet?${p.toString()}`;
    }
    case "linkedin":
      return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(link ? `${text}\n\n${link}` : text)}`;
    default:
      // Instagram, TikTok and YouTube have no web composer link; the startup uploads the media with the caption.
      return undefined;
  }
}

const UPLOAD_POST_PLATFORM: Record<Channel, string> = {
  linkedin: "linkedin",
  x: "x",
  instagram: "instagram",
  tiktok: "tiktok",
  youtube: "youtube",
};

export interface UploadPostResult {
  success?: boolean;
  request_id?: string;
  results?: Record<string, { success?: boolean; url?: string; error?: string }>;
  [k: string]: unknown;
}

/**
 * Upload-Post takes multipart form data: `video` (file or public URL) on /api/upload, `photos[]` on /api/upload_photos,
 * text-only on /api/upload_text; `user` is the connected profile and `platform[]` the targets.
 */
export async function uploadPost(p: {
  user: string;
  channels: Channel[];
  text: string;
  title?: string;
  videoUrl?: string;
  imageUrl?: string;
}): Promise<UploadPostResult> {
  const form = new FormData();
  form.set("user", p.user);
  for (const c of p.channels) form.append("platform[]", UPLOAD_POST_PLATFORM[c]);
  form.set("title", (p.title ?? p.text).slice(0, 100));
  form.set("description", p.text);
  let path = "/api/upload_text";
  if (p.videoUrl) {
    path = "/api/upload";
    form.set("video", p.videoUrl);
  } else if (p.imageUrl) {
    path = "/api/upload_photos";
    form.append("photos[]", p.imageUrl);
  }
  form.set("async_upload", "true");
  return fetchJson<UploadPostResult>(`${config.publish.uploadPostBaseUrl}${path}`, {
    method: "POST",
    headers: { Authorization: `Apikey ${config.publish.uploadPostKey}` },
    body: form,
    timeoutMs: 60_000,
    label: "Upload-Post",
  });
}

/** Push the approved package to the startup's own automation (Zapier, Make, n8n) when they gave a hook URL. */
export async function pushWebhook(url: string, payload: unknown): Promise<void> {
  await fetchJson(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    timeoutMs: 15_000,
    label: "publish webhook",
  });
}
