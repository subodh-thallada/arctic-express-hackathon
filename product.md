# Product (working name OPEN)

## One line
An AI marketing agency for startups. It watches the web for what is moving in your market, makes the post or video for that moment, and proposes it. A human accepts or rejects. You pay only for what you accept.

## Problem
Distribution is now the hardest problem for everybody who builds. Two things are missing: execution speed, and knowing what people like right now.

## Who it is for
Startups and solo builders with a product and no marketing team. First demo customer: OPEN (one concrete startup, ideally one a judge names).

## The loop (build this one loop)
1. **Onboard.** Paste your website. The agent reads it (Keenable Fetch) and learns product, audience and competitors.
2. **Watch.** Standing watches on trend sources and competitors. Keenable Monitors give the trigger. Keenable Search confirms across independent sources. Sources tested today through Keenable search, titles and dates only: TikTok "top trending sounds" pages dated 30 Nov, Instagram "reel trends this week" pages, daily trend tracker sites dated 3 Dec, Reddit top-of-week with scores, Hacker News, Product Hunt.
3. **Detect.** A trend is real when it appears in three or more independent sources within a few days, or its score rose between two of our stored readings. We store every reading with a time. Keenable supplies readings; the pattern rule is our code.
4. **Create.** For a trend that fits this startup, make the content on the spot: a short marketing video (Higgsfield) plus post text per channel (LinkedIn, X, YouTube, TikTok). Not only video: any content the moment calls for.
5. **Propose.** A proposal card shows the evidence (sourced table, one link per row), the draft (watermarked), and Accept / Reject.
6. **Accept.** One credit is debited (CREEM customer credits, idempotent on the proposal id), the clean export is released, and the post is published or handed over for posting. Reject costs nothing.

## Keenable (must be central)
- Fetch: learn the startup site and competitors.
- Monitors: the trigger. They run every 10 minutes, so the stage trigger is a replay and we say so.
- Search: confirm and date the trend.
- SELECT: the evidence table on the card. Untested, needs a key.
- Time Machine: show the trend was not there a month ago. Early access, must be enabled by Keenable. Without it, history starts today.

## CREEM (must be central)
- Credits: top up by checkout, debit on Accept, nothing on Reject, reverse if an accepted item fails its own source re-check.
- Subscription: pays for the standing watches. Cancelling deletes them.
- Licence key: the export ticket for an accepted item.
- Affiliates / storefront / revenue splits: OPEN, test-mode support unknown.
- Rule to respect: products that generate video must use Customer Credits and CREEM's Moderation API (ask the CREEM desk).

## Higgsfield
Makes the video. Not a sponsor: it adds to the demo, not to the integration score. The API exists and is asynchronous. Generation time is unmeasured. Cost is about $0.13 to $1.03 per 5-second clip (derived from listed per-second prices). If a clip cannot finish live, show a live submit and a pre-generated clip, and say so.

## Human in the loop
Nothing is posted without Accept. Taste stays with the human; speed is ours.

## Demo (90 seconds)
Judge names a startup. Site is read and competitors are listed. A trend trigger arrives (replay, said aloud) with live search evidence beside it. The proposal card builds with video and post text. The judge presses Accept: one credit goes, the export unlocks. A second card is rejected and the balance does not move.

## Comparable
- Yorby: ASSERTED. Search snippets only, no company page read today. One snippet (f4.fund/startups/yorby-ai) describes an AI marketing agency for creators that sources, trains and manages creators for brands; another (a March 2026 founder-video summary) calls it an AI social media marketing tool for hiring creators and content inspiration. No official site or ycombinator.com page was found. Our difference as stated by the team: the database is live.
- GetCrux (YC launch page): turns competitor ads into ad creatives. ASSERTED, from the team brief; not in repo notes.
- Exploding Topics and Spate (YC S18): sell the trend signal and stop there. ASSERTED, from the team brief; not in repo notes.
- Intercom Fin: pay per resolution, the pay-on-accept precedent. ASSERTED, from the team brief; not in repo notes.

## Honest limits
- Keenable sees public pages, not likes or views behind logins. "What people like" means public trend pages and scored lists, not sales.
- Keenable page dates are unreliable. Parse dates from the text.
- Trend-tracking sites already exist. Ours ends in made content and an accept-or-reject decision.

## OPEN
- Product name.
- Price per credit and per watch plan.
- Whether posting to LinkedIn / X / YouTube / TikTok is automatic today or an export the human posts (each platform needs its own app approval; not checked).
- First demo customer.
- Whether Time Machine gets enabled.
- Higgsfield generation time.
- CREEM test-mode support for affiliates, storefront, splits.

## Not today
Analytics on how posts performed. More than one loop. Any claim about sales or reach.
