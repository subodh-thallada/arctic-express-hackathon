/**
 * LinkedIn's own Posts API, for a brand that named the member or page it posts as (Brand.linkedinAuthor).
 * The token stays in the environment, never in the database, so one member who admins several pages can post for
 * each of those brands with w_organization_social, or for themself with w_member_social.
 * A clip or cover goes up first (Videos or Images API) and the post points at its urn.
 */
import { config } from "../config";
import { fetchJson, HttpError, sleep } from "../util";

export function linkedinConfigured(): boolean {
  return Boolean(config.linkedin.accessToken);
}

/** LinkedIn caps commentary at 3000 characters. */
const MAX_COMMENTARY = 3000;

function headers(): Record<string, string> {
  return {
    Authorization: `Bearer ${config.linkedin.accessToken}`,
    "LinkedIn-Version": config.linkedin.version,
    "X-Restli-Protocol-Version": "2.0.0",
    "Content-Type": "application/json",
  };
}

const api = (path: string) => `${config.linkedin.baseUrl}/rest${path}`;

/** Commentary is "little text": these characters are markup, and an unescaped one can drop the rest of the post. */
export function littleText(s: string): string {
  return s.replace(/[\\|{}@[\]()<>#*_~]/g, (c) => `\\${c}`);
}

async function download(url: string): Promise<Uint8Array<ArrayBuffer>> {
  const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new HttpError(502, `media download ${res.status}`);
  return new Uint8Array(await res.arrayBuffer());
}

/** LinkedIn's upload docs: an image PUT carries the token, a video part PUT must not. */
async function put(url: string, body: Uint8Array<ArrayBuffer>, withToken: boolean): Promise<Response> {
  const res = await fetch(url, {
    method: "PUT",
    headers: { ...(withToken ? { Authorization: `Bearer ${config.linkedin.accessToken}` } : {}), "Content-Type": "application/octet-stream" },
    body,
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) throw new HttpError(502, `LinkedIn upload ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res;
}

interface VideoInit {
  value: { video: string; uploadToken?: string; uploadInstructions: { uploadUrl: string; firstByte: number; lastByte: number }[] };
}

async function uploadVideo(owner: string, url: string): Promise<string> {
  const bytes = await download(url);
  const init = await fetchJson<VideoInit>(api("/videos?action=initializeUpload"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ initializeUploadRequest: { owner, fileSizeBytes: bytes.byteLength, uploadCaptions: false, uploadThumbnail: false } }),
    label: "LinkedIn video init",
  });
  const { video, uploadToken = "", uploadInstructions } = init.value;
  // LinkedIn splits a large file into byte ranges; finalizing needs each part's ETag in order.
  const etags: string[] = [];
  for (const part of uploadInstructions) {
    const res = await put(part.uploadUrl, bytes.subarray(part.firstByte, part.lastByte + 1), false);
    etags.push(res.headers.get("etag") ?? "");
  }
  await fetchJson(api("/videos?action=finalizeUpload"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ finalizeUploadRequest: { video, uploadToken, uploadedPartIds: etags } }),
    label: "LinkedIn video finalize",
  });
  // A post that points at a clip still processing is refused, so wait until LinkedIn says it is available.
  for (let i = 0; i < config.publish.pollTries; i++) {
    const v = await fetchJson<{ status?: string }>(api(`/videos/${encodeURIComponent(video)}`), { headers: headers(), label: "LinkedIn video status" });
    if (v.status === "AVAILABLE") return video;
    if (v.status === "PROCESSING_FAILED") throw new HttpError(502, "LinkedIn could not process the clip.");
    await sleep(config.publish.pollMs);
  }
  throw new HttpError(504, "LinkedIn was still processing the clip; nothing was posted.");
}

async function uploadImage(owner: string, url: string): Promise<string> {
  const bytes = await download(url);
  const init = await fetchJson<{ value: { uploadUrl: string; image: string } }>(api("/images?action=initializeUpload"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ initializeUploadRequest: { owner } }),
    label: "LinkedIn image init",
  });
  await put(init.value.uploadUrl, bytes, true);
  return init.value.image;
}

export interface LinkedInPost {
  id: string;
  url: string;
}

/** Post as `author`, with the clip when there is one, else the cover, else text alone. */
export async function postToLinkedIn(p: { author: string; text: string; title?: string; videoUrl?: string; imageUrl?: string }): Promise<LinkedInPost> {
  const media = p.videoUrl
    ? { id: await uploadVideo(p.author, p.videoUrl), ...(p.title ? { title: p.title.slice(0, 200) } : {}) }
    : p.imageUrl
      ? { id: await uploadImage(p.author, p.imageUrl) }
      : undefined;
  const res = await fetch(api("/posts"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      author: p.author,
      commentary: littleText(p.text).slice(0, MAX_COMMENTARY),
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      ...(media ? { content: { media } } : {}),
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new HttpError(res.status, `LinkedIn post ${res.status}: ${(await res.text()).slice(0, 300)}`);
  // The new post's urn comes back only in this header; the body is empty.
  const id = res.headers.get("x-restli-id") ?? "";
  return { id, url: id ? `https://www.linkedin.com/feed/update/${id}/` : "" };
}
