/**
 * Turn an accepted proposal into posts. A brand that connected LinkedIn or Instagram posts there through the network's
 * own API; any other channel goes through Upload-Post when the brand has a profile there; otherwise the startup gets a
 * share link per network (X and LinkedIn composers open prefilled) plus the media and caption to upload.
 * A startup's own Zapier/Make hook gets the full package either way.
 */
import { emit } from "../activity";
import { instagramConfigured, postToInstagram } from "../integrations/instagram";
import { linkedinConfigured, postToLinkedIn } from "../integrations/linkedin";
import { intentUrl, pushWebhook, uploadPost, uploadPostConfigured } from "../integrations/publish";
import { store } from "../store";
import type { Brand, Channel, Proposal, Publication } from "../types";
import { now } from "../util";

/** A hashtag is one word: the writer sometimes returns "ML Engineering", which no network would link. */
export function hashtags(h?: string[]): string {
  const clean = (h ?? []).map((t) => t.replace(/^#/, "").replace(/[^\p{L}\p{N}_]/gu, "")).filter(Boolean);
  return clean.length ? "\n\n" + [...new Set(clean)].map((t) => `#${t}`).join(" ") : "";
}

export function captionFor(p: Proposal, channel: Channel): { text: string; title?: string } {
  const c = p.content;
  const tags = (h?: string[]) => hashtags(h);
  switch (channel) {
    case "linkedin":
      return { text: c.linkedin?.text ?? c.hook };
    case "x":
      return { text: c.x?.post ?? c.hook };
    case "instagram":
      return { text: (c.instagram?.caption ?? c.hook) + tags(c.instagram?.hashtags) };
    case "tiktok":
      return { text: (c.tiktok?.caption ?? c.hook) + tags(c.tiktok?.hashtags) };
    case "youtube":
      return { text: c.youtube?.description ?? c.hook, title: c.youtube?.title ?? c.hook };
  }
}

export function mediaUrl(p: Proposal): { video?: string; image?: string } {
  return {
    video: p.media.find((m) => m.kind === "video" && m.status === "completed")?.url,
    image: p.media.find((m) => m.kind === "image" && m.status === "completed")?.url,
  };
}

/** Networks that cannot take a text-only post. */
const NEEDS_MEDIA: Channel[] = ["instagram", "tiktok", "youtube"];

export type DirectMethod = "linkedin_api" | "instagram_api" | "upload_post";

/** The clip is still being made, so a post by API waits for it rather than going out without it. */
export function clipRendering(p: Proposal): boolean {
  const v = p.media.find((m) => m.kind === "video");
  return v?.status === "queued" || v?.status === "running";
}

/**
 * How a channel posts by API for this brand, or null when the startup posts it by hand. The network's own API wins
 * over Upload-Post (D-017); a network that needs media gets no route when there is no clip or cover and none is coming.
 */
export function routeFor(brand: Brand, p: Proposal, channel: Channel): DirectMethod | null {
  const route: DirectMethod | null =
    channel === "linkedin" && brand.linkedinAuthor && linkedinConfigured()
      ? "linkedin_api"
      : channel === "instagram" && brand.instagramUserId && instagramConfigured()
        ? "instagram_api"
        : uploadPostConfigured() && brand.uploadPostUser
          ? "upload_post"
          : null;
  const media = mediaUrl(p);
  if (route && NEEDS_MEDIA.includes(channel) && !media.video && !media.image && !clipRendering(p)) return null;
  return route;
}

/** Post one channel by API with the startup's edit if they made one. Null means no route: hand it over instead. */
export async function postDirect(brand: Brand, p: Proposal, channel: Channel): Promise<{ method: DirectMethod; url?: string } | null> {
  const method = routeFor(brand, p, channel);
  if (!method) return null;
  const drafted = captionFor(p, channel);
  const text = p.edits?.[channel] ?? drafted.text;
  const media = mediaUrl(p);
  switch (method) {
    case "linkedin_api": {
      const r = await postToLinkedIn({ author: brand.linkedinAuthor!, text, title: drafted.title ?? p.content.hook, videoUrl: media.video, imageUrl: media.image });
      return { method, url: r.url || undefined };
    }
    case "instagram_api": {
      const r = await postToInstagram({ userId: brand.instagramUserId!, caption: text, videoUrl: media.video, imageUrl: media.image });
      return { method, url: r.url || undefined };
    }
    case "upload_post": {
      const r = await uploadPost({
        user: brand.uploadPostUser!,
        channels: [channel],
        text,
        title: drafted.title,
        videoUrl: media.video,
        imageUrl: media.video ? undefined : media.image,
      });
      return { method, url: r.results?.[channel]?.url };
    }
  }
}

export async function publishProposal(brand: Brand, proposal: Proposal): Promise<Proposal> {
  const media = mediaUrl(proposal);
  const pubs: Publication[] = [];
  for (const channel of brand.channels) {
    const { text } = captionFor(proposal, channel);
    try {
      const direct = await postDirect(brand, proposal, channel);
      if (direct) {
        pubs.push({ channel, method: direct.method, status: "posted", url: direct.url, at: now() });
        continue;
      }
    } catch (err) {
      pubs.push({ channel, method: routeFor(brand, proposal, channel)!, status: "failed", error: (err as Error).message.slice(0, 300), at: now() });
      continue;
    }
    const link = intentUrl(channel, text);
    pubs.push({ channel, method: link ? "intent" : "manual", status: "ready", url: link ?? media.video ?? media.image, at: now() });
  }
  if (brand.publishWebhookUrl) {
    try {
      await pushWebhook(brand.publishWebhookUrl, {
        brand: { id: brand.id, name: brand.name },
        proposalId: proposal.id,
        content: proposal.content,
        media,
        captions: Object.fromEntries(brand.channels.map((c) => [c, captionFor(proposal, c)])),
      });
    } catch (err) {
      await emit("publish.webhook_failed", (err as Error).message.slice(0, 200), { brandId: brand.id });
    }
  }
  const posted = pubs.filter((p) => p.status === "posted").length;
  const handed = pubs.filter((p) => p.status === "ready").length;
  const updated = (await store().proposals.update(proposal.id, { publications: pubs, status: "published", updatedAt: now() }))!;
  await emit(
    "publish.done",
    posted ? `Posted to ${posted} network(s)${handed ? `, ${handed} ready to post` : ""}` : `Ready to post on ${handed} network(s)`,
    { brandId: brand.id, data: { proposalId: proposal.id, publications: pubs } },
  );
  return updated;
}
