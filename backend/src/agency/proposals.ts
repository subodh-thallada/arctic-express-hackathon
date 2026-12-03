/**
 * Decisions on a pack (product.md screen 3): accepting debits credits exactly once and releases the work; rejecting
 * costs nothing and asks for a reason; edits, accepts, rejects and take-downs each leave a learning for the next pack.
 */
import { emit } from "../activity";
import { higgsfieldConfigured } from "../integrations/higgsfield";
import { store } from "../store";
import type { Brand, Channel, Proposal } from "../types";
import { HttpError, now, truncate } from "../util";
import { chargeProposal, refundVideo } from "./billing";
import { captionFor, clipRendering, postDirect, publishProposal, routeFor } from "./distribute";
import { startRender, type MediaOutcome } from "./media";
import { learn, ledger } from "./memory";

const VIDEO_CHANNELS = ["instagram", "tiktok", "youtube"];
const LABEL: Record<Channel, string> = { linkedin: "LinkedIn", instagram: "Instagram Reel", x: "X", youtube: "YouTube", tiktok: "TikTok" };

export { learn, ledger };

function titleOf(p: Proposal): string {
  return p.origin.title || p.content.hook;
}

async function kindOf(p: Proposal): Promise<string> {
  const t = p.origin.refId ? await store().trends.get(p.origin.refId) : null;
  return t?.kind ?? "topic";
}

export interface AcceptOptions {
  withVideo?: boolean;
  by?: "human" | "autopilot";
  /** Distribute at once (admin API, Autopilot); the Kairos screen publishes per channel instead. */
  publish?: boolean;
}

export async function acceptProposal(id: string, opts: AcceptOptions = {}): Promise<Proposal> {
  const p = await store().proposals.get(id);
  if (!p) throw new HttpError(404, "This proposal does not exist (any more).");
  if (p.status === "accepted" || p.status === "published") return p; // a double click charges once
  if (p.status !== "ready") throw new HttpError(409, `This pack is ${p.status === "taken_down" ? "taken down" : p.status}.`);
  const brand = await store().brands.get(p.brandId);
  if (!brand) throw new HttpError(404, "brand not found");

  const wantsVideo = opts.withVideo ?? brand.channels.some((c) => VIDEO_CHANNELS.includes(c));
  const withVideo = wantsVideo && higgsfieldConfigured();
  const charge = await chargeProposal(brand, p, withVideo);
  const by = opts.by ?? "human";
  const accepted = (await store().proposals.update(p.id, {
    status: "accepted",
    acceptedBy: by,
    creditsCharged: charge.charged,
    creditTransactions: { post: charge.postTx, video: charge.videoTx },
    updatedAt: now(),
  }))!;
  await ledger({ brandId: brand.id, kind: "accepted", title: titleOf(p), credits: -charge.charged, proposalId: p.id, transactionId: charge.postTx });
  await learn(brand.id, "accept", `You said yes to "${truncate(titleOf(p), 80)}". More ${await kindOf(p)} reactions like this, sooner.`);
  await emit("proposal.accepted", `Accepted by ${by === "autopilot" ? "Autopilot" : "you"}${charge.charged ? ` for ${charge.charged} credit${charge.charged === 1 ? "" : "s"}` : ""}`, {
    brandId: brand.id,
    agent: "Publisher",
    kind: "make",
    action: by === "autopilot" ? "Accepting on autopilot" : "You said yes",
    trendId: p.origin.refId,
    data: { proposalId: p.id },
  });

  if (withVideo) {
    await emit("media.video", `You said yes, so the clip for "${truncate(titleOf(p), 60)}" is being made now.`, {
      brandId: brand.id, agent: "Video", kind: "make", action: "Rendering the video", trendId: p.origin.refId,
    });
    await startRender(p.id, "video");
    const after = (await store().proposals.get(p.id))!;
    const video = after.media.find((m) => m.kind === "video");
    if (video?.status === "failed" || video?.status === "skipped") await refundVideo(brand, after);
    if (!opts.publish) return by === "human" ? autoPost(p.id) : after;
    if (video?.status === "queued" || video?.status === "running") return (await store().proposals.update(p.id, { publishWhenReady: true }))!;
    return publishProposal(brand, after);
  }
  if (opts.publish) return publishProposal(brand, accepted);
  return by === "human" ? autoPost(p.id) : accepted;
}

/**
 * After a human yes, every channel the brand connected by API posts on its own: at once, or when the clip is done.
 * Autopilot is left out because it posts only to the channels the startup allowed it (scheduler.ts). A failed post
 * never undoes the yes: the credit is spent and the channel stays open to publish by hand (D-017).
 */
export async function autoPost(id: string): Promise<Proposal> {
  const p = (await store().proposals.get(id))!;
  const brand = await store().brands.get(p.brandId);
  if (!brand) return p;
  for (const channel of brand.channels) {
    if (!routeFor(brand, p, channel)) continue;
    await publishChannel(id, channel).catch((err) =>
      emit("publish.failed", `${LABEL[channel]} did not post: ${(err as Error).message.slice(0, 200)}`, {
        brandId: brand.id, agent: "Publisher", kind: "think", action: `Could not post to ${LABEL[channel]}`, trendId: p.origin.refId,
      }),
    );
  }
  return (await store().proposals.get(id))!;
}

export async function rejectProposal(id: string, reason?: string): Promise<Proposal> {
  const p = await store().proposals.get(id);
  if (!p) throw new HttpError(404, "This proposal does not exist (any more).");
  if (p.status !== "ready") return p;
  const updated = (await store().proposals.update(id, { status: "rejected", rejectReason: reason, updatedAt: now() }))!;
  await ledger({ brandId: p.brandId, kind: "rejected", title: titleOf(p), credits: 0, proposalId: id, reason });
  await learn(p.brandId, "reject", `"${reason ?? "No reason"}" on "${truncate(titleOf(p), 80)}". Fewer drafts like this one.`);
  await emit("proposal.rejected", `Rejected${reason ? ` (${reason})` : ""}. No credits charged.`, {
    brandId: p.brandId, agent: "Publisher", kind: "think", action: "You said no", trendId: p.origin.refId, data: { proposalId: id, reason },
  });
  return updated;
}

/** The startup's own wording replaces the draft and becomes the example for the next ones. */
export async function editDraft(id: string, channel: Channel, text: string): Promise<Proposal> {
  const p = await store().proposals.get(id);
  if (!p) throw new HttpError(404, "This proposal does not exist (any more).");
  const brand = await store().brands.get(p.brandId);
  const before = p.edits?.[channel] ?? (brand ? captionFor(p, channel).text : "");
  const updated = (await store().proposals.update(id, { edits: { ...(p.edits ?? {}), [channel]: text }, updatedAt: now() }))!;
  const cut = before.length ? Math.round((1 - text.length / before.length) * 100) : 0;
  await learn(
    p.brandId,
    "edit",
    cut >= 10
      ? `You cut the ${LABEL[channel]} draft by ${cut}%. Shorter ${LABEL[channel]} drafts from now on.`
      : `You rewrote the ${LABEL[channel]} draft. Your wording is the example from now on: "${truncate(text, 140)}"`,
  );
  return updated;
}

/**
 * Publish one channel of an accepted pack. With a connected account (the network's own API or Upload-Post) it posts
 * and returns the link; otherwise the link is null and the screen copies the text and opens the network
 * (product.md "copy and open"). A post by API waits for a clip still rendering, so it goes out with the video.
 */
export async function publishChannel(id: string, channel: Channel, by: "human" | "autopilot" = "human"): Promise<Proposal> {
  const p = await store().proposals.get(id);
  if (!p || p.status === "ready" || p.status === "rejected" || p.status === "taken_down" || p.status === "drafting") {
    throw new HttpError(409, "Accept the pack before publishing it.");
  }
  const brand = (await store().brands.get(p.brandId)) as Brand;
  // A second click, or Autopilot after an automatic post, must not put the same pack on the network twice.
  if (p.published?.some((x) => x.channel === channel && x.link)) return p;
  if (routeFor(brand, p, channel) && clipRendering(p)) {
    const updated = (await store().proposals.update(id, { postWhenReady: [...new Set([...(p.postWhenReady ?? []), channel])], updatedAt: now() }))!;
    await emit("publish.waiting", `${LABEL[channel]} posts as soon as the clip is done.`, {
      brandId: p.brandId, agent: "Publisher", kind: "think", action: `Waiting for the clip to post to ${LABEL[channel]}`, trendId: p.origin.refId,
    });
    return updated;
  }
  const direct = await postDirect(brand, p, channel);
  const link = direct?.url ?? null;
  const published = [...(p.published ?? []).filter((x) => x.channel !== channel), { channel, link }];
  const updated = (await store().proposals.update(id, {
    status: "published",
    published,
    postWhenReady: (p.postWhenReady ?? []).filter((c) => c !== channel),
    updatedAt: now(),
  }))!;
  await emit("publish.channel", direct ? `Posted to ${LABEL[channel]}.` : `Ready on ${LABEL[channel]}: the text is copied, paste it and post.`, {
    brandId: p.brandId,
    agent: "Publisher",
    kind: "make",
    action: by === "autopilot" ? `Published on autopilot to ${LABEL[channel]}` : `Publishing to ${LABEL[channel]}`,
    trendId: p.origin.refId,
    sourceUrl: link ?? undefined,
  });
  return updated;
}

/** Take down an Autopilot post. Whether the credit comes back is not decided (product.md), so it does not. */
export async function takeDown(id: string): Promise<Proposal> {
  const p = await store().proposals.get(id);
  if (!p) throw new HttpError(404, "This proposal does not exist (any more).");
  if (p.status !== "published") throw new HttpError(409, "Only a published pack can be taken down.");
  const updated = (await store().proposals.update(id, { status: "taken_down", updatedAt: now() }))!;
  await learn(p.brandId, "reject", `You took down "${truncate(titleOf(p), 80)}". Autopilot holds packs like this for you from now on.`);
  await emit("publish.takedown", `"${truncate(titleOf(p), 60)}" is marked as removed. Remove it on each network by hand.`, {
    brandId: p.brandId, agent: "Publisher", kind: "think", action: "Taken down", trendId: p.origin.refId,
  });
  return updated;
}

/** After a render finishes: refund a failed video; publish packs whose distribution waited for the clip. */
export async function onMediaOutcome(o: MediaOutcome): Promise<void> {
  if (o.kind !== "video" || (o.proposal.status !== "accepted" && o.proposal.status !== "published")) return;
  if (o.status !== "completed" && o.status !== "failed") return;
  const brand = await store().brands.get(o.proposal.brandId);
  if (!brand) return;
  if (o.status === "failed" && !o.proposal.videoRefunded) {
    await refundVideo(brand, o.proposal);
    await store().proposals.update(o.proposal.id, { videoRefunded: true });
  }
  if (o.proposal.publishWhenReady) {
    await store().proposals.update(o.proposal.id, { publishWhenReady: false });
    await publishProposal(brand, (await store().proposals.get(o.proposal.id))!);
  }
  const waiting = o.proposal.postWhenReady ?? [];
  if (waiting.length) {
    // Cleared before posting, so a later report of the same clip finds nothing left to post.
    await store().proposals.update(o.proposal.id, { postWhenReady: [] });
    for (const channel of waiting) {
      await publishChannel(o.proposal.id, channel, o.proposal.acceptedBy ?? "human").catch((err) =>
        emit("publish.failed", `${LABEL[channel]} did not post: ${(err as Error).message.slice(0, 200)}`, {
          brandId: brand.id, agent: "Publisher", kind: "think", action: `Could not post to ${LABEL[channel]}`, trendId: o.proposal.origin.refId,
        }),
      );
    }
  }
  if (o.status === "completed") {
    await emit("media.video_ready", `The short video for "${truncate(titleOf(o.proposal), 60)}" is done.`, {
      brandId: brand.id, agent: "Video", kind: "make", action: "Video ready", trendId: o.proposal.origin.refId,
    });
  }
}
