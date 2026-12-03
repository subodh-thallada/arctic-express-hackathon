/**
 * Accept and reject (product.md step 6): accepting debits credits and releases the work; rejecting costs nothing.
 * Videos render only after payment, then the package is published or handed over.
 */
import { emit } from "../activity";
import { higgsfieldConfigured } from "../integrations/higgsfield";
import { store } from "../store";
import type { Proposal } from "../types";
import { HttpError, now } from "../util";
import { chargeProposal, refundVideo } from "./billing";
import { publishProposal } from "./distribute";
import { startRender, type MediaOutcome } from "./media";

const VIDEO_CHANNELS = ["instagram", "tiktok", "youtube"];

export async function acceptProposal(id: string, opts: { withVideo?: boolean; by?: "human" | "autopilot" } = {}): Promise<Proposal> {
  const p = await store().proposals.get(id);
  if (!p) throw new HttpError(404, "proposal not found");
  if (p.status === "accepted" || p.status === "published") return p;
  if (p.status !== "ready") throw new HttpError(409, `proposal is ${p.status}`);
  const brand = await store().brands.get(p.brandId);
  if (!brand) throw new HttpError(404, "brand not found");

  const wantsVideo = opts.withVideo ?? brand.channels.some((c) => VIDEO_CHANNELS.includes(c));
  const withVideo = wantsVideo && higgsfieldConfigured();
  const charge = await chargeProposal(brand, p, withVideo);
  const accepted = (await store().proposals.update(p.id, {
    status: "accepted",
    creditsCharged: charge.charged,
    creditTransactions: { post: charge.postTx, video: charge.videoTx },
    updatedAt: now(),
  }))!;
  await emit("proposal.accepted", `Accepted by ${opts.by ?? "human"}${charge.charged ? ` for ${charge.charged} credits` : ""}`, {
    brandId: brand.id,
    data: { proposalId: p.id },
  });

  if (withVideo) {
    await startRender(p.id, "video");
    const after = (await store().proposals.get(p.id))!;
    const video = after.media.find((m) => m.kind === "video");
    if (video?.status === "completed") return publishProposal(brand, after);
    if (video?.status === "failed" || video?.status === "skipped") {
      await refundVideo(brand, after);
      return publishProposal(brand, after);
    }
    return after;
  }
  return publishProposal(brand, accepted);
}

export async function rejectProposal(id: string, reason?: string): Promise<Proposal> {
  const p = await store().proposals.get(id);
  if (!p) throw new HttpError(404, "proposal not found");
  if (p.status !== "ready") throw new HttpError(409, `proposal is ${p.status}`);
  const updated = (await store().proposals.update(id, { status: "rejected", error: reason, updatedAt: now() }))!;
  await emit("proposal.rejected", "Rejected, no credits charged", { brandId: p.brandId, data: { proposalId: id, reason } });
  return updated;
}

/** After a render finishes: publish accepted work, and refund the video if it failed. */
export async function onMediaOutcome(o: MediaOutcome): Promise<void> {
  if (o.kind !== "video" || o.proposal.status !== "accepted") return;
  if (o.status !== "completed" && o.status !== "failed") return;
  const brand = await store().brands.get(o.proposal.brandId);
  if (!brand) return;
  if (o.status === "failed" && !o.proposal.videoRefunded) {
    await refundVideo(brand, o.proposal);
    await store().proposals.update(o.proposal.id, { videoRefunded: true });
  }
  await publishProposal(brand, (await store().proposals.get(o.proposal.id))!);
}
