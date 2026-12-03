/**
 * Turn an accepted proposal into posts. With Upload-Post and a connected profile, post directly; otherwise hand the
 * startup a share link per network (X and LinkedIn composers open prefilled) plus the media and caption to upload.
 * A startup's own Zapier/Make hook gets the full package either way.
 */
import { emit } from "../activity";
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

export async function publishProposal(brand: Brand, proposal: Proposal): Promise<Proposal> {
  const media = mediaUrl(proposal);
  const pubs: Publication[] = [];
  for (const channel of brand.channels) {
    const { text, title } = captionFor(proposal, channel);
    const hasMedia = Boolean(media.video || media.image);
    if (uploadPostConfigured() && brand.uploadPostUser && (hasMedia || !NEEDS_MEDIA.includes(channel))) {
      try {
        const r = await uploadPost({
          user: brand.uploadPostUser,
          channels: [channel],
          text,
          title,
          videoUrl: media.video,
          imageUrl: media.video ? undefined : media.image,
        });
        const url = r.results?.[channel]?.url;
        pubs.push({ channel, method: "upload_post", status: "posted", url, at: now() });
        continue;
      } catch (err) {
        pubs.push({ channel, method: "upload_post", status: "failed", error: (err as Error).message.slice(0, 300), at: now() });
        continue;
      }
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
