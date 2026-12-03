/**
 * Meta's Instagram content publishing API, for a brand that named its professional account (Brand.instagramUserId).
 * Publishing is two steps: Instagram fetches the media from its public URL into a container, then the container is
 * published. Instagram has no text-only post, so a pack without a clip or cover is never sent here.
 */
import { config } from "../config";
import { fetchJson, HttpError, sleep } from "../util";

export function instagramConfigured(): boolean {
  return Boolean(config.instagram.accessToken);
}

/** Instagram caps a caption at 2200 characters. */
const MAX_CAPTION = 2200;

const graph = (path: string) => `${config.instagram.graphBase}/${config.instagram.version}${path}`;

function form(params: Record<string, string>): URLSearchParams {
  return new URLSearchParams({ ...params, access_token: config.instagram.accessToken });
}

/** Graph errors arrive as {error: {message}}; keep the message, not the JSON around it. */
async function call<T>(url: string, init: RequestInit, label: string): Promise<T> {
  try {
    return await fetchJson<T>(url, { ...init, label });
  } catch (err) {
    const data = (err as HttpError).data as { error?: { message?: string } } | undefined;
    if (err instanceof HttpError && data?.error?.message) throw new HttpError(err.status, `${label} ${err.status}: ${data.error.message}`, data);
    throw err;
  }
}

export interface InstagramPost {
  id: string;
  url: string;
}

/** A Reel when there is a clip, else a photo post of the cover. */
export async function postToInstagram(p: { userId: string; caption: string; videoUrl?: string; imageUrl?: string }): Promise<InstagramPost> {
  if (!p.videoUrl && !p.imageUrl) throw new HttpError(422, "Instagram needs a clip or an image; it has no text-only post.");
  const caption = p.caption.slice(0, MAX_CAPTION);
  const media: Record<string, string> = p.videoUrl ? { media_type: "REELS", video_url: p.videoUrl, share_to_feed: "true" } : { image_url: p.imageUrl! };
  const container = await call<{ id: string }>(graph(`/${p.userId}/media`), { method: "POST", body: form({ ...media, caption }) }, "Instagram container");

  // Publishing a container Instagram has not finished fetching fails, so wait for FINISHED.
  let ready = false;
  for (let i = 0; i < config.publish.pollTries && !ready; i++) {
    const q = new URLSearchParams({ fields: "status_code", access_token: config.instagram.accessToken });
    const s = await call<{ status_code?: string }>(graph(`/${container.id}?${q}`), {}, "Instagram status");
    if (s.status_code === "FINISHED") ready = true;
    else if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new HttpError(502, `Instagram could not take the media (${s.status_code}).`);
    else await sleep(config.publish.pollMs);
  }
  if (!ready) throw new HttpError(504, "Instagram was still processing the media; nothing was posted.");

  const published = await call<{ id: string }>(graph(`/${p.userId}/media_publish`), { method: "POST", body: form({ creation_id: container.id }) }, "Instagram publish");
  // media_publish returns only the id; the link is one more read, and a failed read still leaves a live post.
  const q = new URLSearchParams({ fields: "permalink", access_token: config.instagram.accessToken });
  const link = await call<{ permalink?: string }>(graph(`/${published.id}?${q}`), {}, "Instagram permalink").catch(() => ({ permalink: undefined }));
  return { id: published.id, url: link.permalink ?? "" };
}
