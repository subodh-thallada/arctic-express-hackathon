Earlier build-level description, superseded by /product.md as the product summary.

# Product (working name OPEN)

Research: [notes/research/](./) and the short pitch [pitch.md](pitch.md).

## Positioning and pitch
### Positioning line

**The marketing agency that watches your market live: when something moves, the post or the video is already made, and you pay only for what you approve.**

The team's words: "an AI agency that never sleeps and reacts in real time."

The pitch line: **"We are faster than your competitor. A trend has to be copied fast, and by the time a human agency has a brief, it is over."**

One sentence for a judge: "A startup has no time to watch its competitors and no agency budget; we watch the web for it, make the content at the moment it matters, and charge only for a yes."


## User journey, screen by screen

| # | Screen | What the user sees and does | Behind it |
|---|---|---|---|
| 1 | **Start from a URL** | Pastes the company website. In a few seconds: what you sell, to whom, tone of voice, three to five competitors, the topics worth watching. The user corrects anything wrong and confirms. | Keenable Fetch with a prompt on the site (measured this morning: 1.3 to 8 s per page); Keenable Search for competitors; an LLM writes the profile. A CREEM customer and a credit account are created for the workspace. |
| 2 | **Watch list** | Three groups: competitor pages (pricing, blog, changelog), topics (search phrases), communities (a subreddit's top of the week, Hacker News front page, Product Hunt weekly). Each row shows when it was last checked and what it last found. Add or remove a watch. | One Keenable Monitor per watch, each with a signed webhook to us. We store the first reading ourselves, because change over time is not readable from the web. |
| 3 | **Trend feed** | A dated list of what moved: "Competitor X raised prices", "Tool Y shuts down on 31 December", "your topic is the top post of the week". Each item shows its sources and one of two states: proposed, or not proposed with the reason ("one source only", "date is in the past", "not about your market"). | Monitor webhook, then a Search for a second source, then a Fetch to re-read the claim. The date is parsed from the page text, because `published_at` is unreliable (measured). The refusals stay visible on purpose. |
| 4 | **Proposal card** | Left: the evidence, dated and linked. Middle: the content, a post written per channel and, where a video fits, a short clip, both marked DRAFT. Right: the price in credits, "Accept", "Reject", and "Edit" for the text. | An LLM writes the post from the brand profile plus the evidence. Higgsfield makes the clip (generation time OPEN). Nothing has been charged. |
| 5 | **Accept or reject** | Reject: the card closes, the balance does not move, and the reason is asked in one click ("off brand", "not interesting", "wrong facts") so the next proposals improve. Accept: the credits are debited, the DRAFT mark goes, export and publish unlock. | CREEM credit debit with the proposal id as idempotency key, so a double click charges once. If publishing or the final render fails, the debit is reversed. |
| 6 | **Publish** | Per channel: "Post now" where the channel is connected, otherwise "Copy and open" with the text and the file ready. The published link comes back onto the card. | What each channel allows today is OPEN (open question 5). |
| 7 | **Wallet** | Balance, a ledger line per accepted item (with the reversal shown when one happened), "Top up" opening a CREEM checkout, and the list of rejected proposals at zero cost. | CREEM checkout for credit packs; `checkout.completed` webhook, verified on the raw body, credits the account. |
| 8 | **Mode switch** | One switch: "I approve each one" or "Yolo". Yolo opens the limits: a daily credit cap, the channels it may post to, the kinds of trend it may react to, and whether video is allowed. A counter shows today's spend against the cap. | The cap is checked before every debit. When the cap is reached, or a signal falls outside the limits, the proposal waits for a human instead. |

## What is automatic and what is human

- **Automatic:** reading the website, proposing competitors and topics, watching, finding the second source, refusing weak signals, writing the post, making the video, pricing the proposal, debiting on accept, reversing on failure.
- **Human, always:** confirming the brand profile, choosing the mode, and setting the limits.
- **Human or automatic, by mode:** the yes on each proposal, and the click that publishes.

## Two modes

| | **Human in the loop** (the default) | **Yolo** |
|---|---|---|
| Who says yes | A person presses Accept on each proposal | The owner says yes in advance, inside limits they set |
| Limits | None needed: nothing happens without a click | Daily credit cap; channel list; kinds of trend; video on or off |
| What is charged | One debit per Accept; rejects are free | One debit per post it publishes; nothing is charged for proposals it holds back |
| Outside the limits | Not applicable | The proposal waits in the queue for a human |
| After the fact | Not applicable | Every auto-post is listed with its evidence and can be taken down from the card; whether that returns the credit is the team's call (open question 6) |
| What it is for | Brand-sensitive channels, and the first weeks | Speed: the reaction is out while the trend is still moving |

In human mode nothing is posted without a person pressing a button; that is the answer to "what if it posts something wrong", and it is the same approval-gate pattern one judge uses in his own repository. In yolo mode the answer is the cap and the channel list. "Pay only for what is accepted" holds in both: in yolo mode the acceptance is the standing rule the owner wrote, and the cap is the most it can ever cost in a day.

## "Steal like an artist": where the line is

- **Copied:** the format of a trend (a hook-then-demo structure, a carousel pattern, a kind of joke), its timing (react the same day), and the fact that it is working.
- **Never copied:** someone else's footage, music, text, logo, product name used as if it were ours, or a real person's face or voice. Every video is generated from our own prompt and the customer's own assets; every post is written new; a competitor is named only where the claim is true and has a source on the card.
- **Why it is a hard line and not a preference:** CREEM prohibits "unauthorized products and content for which you do not hold the required licenses, intellectual property rights, or resale rights" (llms-full.md:26677). We sell these assets to the customer, so an asset built on someone else's material would be exactly that.
- **In the product:** the card shows the trend it follows as a source link, never as an embedded copy; the generation prompt never contains a competitor's clip or text to reproduce; and a proposal that could only work by reusing someone's material is refused with that reason shown.

## Data model in one paragraph

A **Workspace** holds the site URL, the brand profile, the CREEM customer id, the credit account id, the mode (human or yolo) and the yolo limits (daily credit cap, channels, trend kinds, video on or off). It has many **Watches** (kind: competitor page, topic search or community; the Keenable monitor id; the last reading). A Watch produces **Signals** (the webhook payload, the sources, the date parsed from text, a relevance score, and a status of proposed or refused with its reason). A proposed Signal has one **Proposal** (the post text per channel, the video job id and file, the price in credits, a status of draft, accepted, rejected or published, and the idempotency key). An accepted Proposal has one **Ledger entry** (the CREEM transaction id and, if reversed, the reversal id) and one **Publication** per channel (the channel, the post link or the share link, the time).

## How each Keenable feature is used

| Feature | Use | In the core loop? |
|---|---|---|
| **Monitors** | The trigger. One per watch, signed webhook. They run every 10 minutes, so on stage the event is a replay of a real one from this morning, said aloud. Free up to 100 monitors (notes/sponsors/keenable.md). | Yes |
| **Search** | Finding competitors at onboarding; the second source for every signal; the one live call a judge sees (under a second, measured). | Yes |
| **Fetch** | Reading the customer's website into the brand profile; re-reading a competitor page before a claim goes into a post. Fetch with a prompt gave a usable price on only 2 of 8 vendor pricing pages this morning, so price claims need a second source. | Yes |
| **SELECT** | The competitor table at onboarding: name, positioning, price, latest launch, one source per cell. This is the "live database" in "like Yorby but the database is live". Seconds to minutes per query and untested by us, so it runs at onboarding or the night before, never inside the 90 seconds. | Stretch; cached for the stage |
| **Time Machine** | "What did this competitor's page say a month ago": the before and after inside a proposal. Early access, returns 403 until Keenable enables it. | Deliberately not in the core; use only if enabled at the desk |

## How each of the eight CREEM features is used

| Feature | Use | Status |
|---|---|---|
| **Credits** | The whole business model. Top-up by checkout; debit on Accept; reverse on failure; ledger in the wallet. | Core. Usable in test mode. |
| **Storefront** | The credit packs are listed on the CREEM storefront, which serves as the pricing page ("a storefront instead of a website", from CREEM's extra-points slide). | Stretch 1. A dashboard switch with no API; behaviour in test mode unknown. |
| **Licence keys** | Each accepted item gets a key: the usage licence for that asset and the ticket for downloading the clean file. | Stretch 2. Usable in test mode. The clean-file gate is our code. |
| **Affiliates** | Freelance marketers and agencies refer startups with a `?ref=` link and earn on their top-ups: the natural channel for an agency product. | Stretch 3. The programme is created in the dashboard; test mode unknown. |
| **Revenue splits** | Each top-up is split between the three founders ("a split pays the whole team"). | Stretch 4. Needs a verified store; test mode unknown. Likely words only today. |
| **Subscriptions** | Deliberately not in the core: the promise is "pay only for what you accept", and the team's earlier decision was pay per use (docs/DECISIONS.md). A possible later plan: a monthly retainer that grants credits. | Not used unless the team decides otherwise (open question 7). |
| **MCP** | Build-time: the agent creates the store's products and checkout through the hosted MCP. It has no tools for credits or licences, so the runtime uses the API. | Build-time only. |
| **CLI** | The seed script: store, credit-pack products and webhook in one command, so the demo store can be rebuilt in a minute. | Build-time only. |

One rule outside the eight: CREEM's restricted list says generative video products "must integrate Customer Credits and the Moderation API" (llms-full.md:26709). Credits are in. The Moderation API is not yet in the plan; ask the CREEM desk whether it applies (open question 9).

## Pricing structure (no numbers invented)

- Watching and proposing are free to the customer. Rejects are free.
- A price per accepted item, in credits, by type: a text post costs less than a post with video. The two values are the team's to set.
- Credits are bought in packs through CREEM checkout. Pack sizes and prices are the team's to set.
- Our cost floor per proposal is known only in part: a 5-second clip costs about $0.13 to $1.03 at Higgsfield's listed per-second prices (derived from listed per-second prices), and CREEM takes 3.9% + $0.40 per top-up. We pay for the videos that get rejected; the accept rate is unknown, so the margin is unknown. Open question 1 is how to carry that.

## The 90-second demo

| Time | On screen | Live or not |
|---|---|---|
| 0:00-0:08 | "Startups cannot watch their market and cannot afford an agency. Ours watches for them and charges only for a yes." | |
| 0:08-0:22 | A judge names a startup's website. The profile appears: what it sells, to whom, competitors. | Live: Fetch and Search |
| 0:22-0:30 | The prepared workspace. A trigger arrives: "a replay of a Monitor event from this morning; Monitors run every ten minutes". A live search beside it shows the same news, dated. | Trigger replayed, said aloud; search live |
| **0:30-0:52 ★ THE MOMENT** | **The proposal card builds: the dated sources, the post, and the video playing, marked DRAFT; price in credits; Accept and Reject.** | Post live; video per open question 2 (pre-generated unless measured fast enough) |
| 0:52-0:58 | A weaker card is rejected: the balance does not move. One more shows "one source only: not proposed". | Live |
| 0:58-1:12 | The judge presses Accept. Credits are debited, DRAFT disappears, the post goes out on one channel and its link returns to the card. | Live; channel per open question 5 |
| 1:12-1:25 | Wallet: the ledger line; a teammate's phone tops up through CREEM checkout with the test card; the signed webhook raises the balance. | Live, test mode, labelled TEST |
| 1:25-1:30 | "Speed is ours. Taste stays yours." | |

If the team chooses to show yolo mode (open question 6): at 1:12 the switch is flipped, the daily cap is visible, and a second proposal publishes itself and debits inside the cap; the top-up moves to the questions.

What to say before being asked: the trigger is a replay, payments are test mode, and the clip was rendered earlier if it was.

## Build split for three people, ending 16:30

| Person | Owns | By 13:30 | By 15:00 | By 16:00 |
|---|---|---|---|---|
| **A: signals** | Onboarding from a URL, watches, Monitors, webhook receiver, second-source check, refusals, live search panel | Brand profile from a URL; one recorded Monitor event replays into a Signal | Real Monitors created by API; refusal reasons; date parsed from text | Judge-URL path rehearsed on five unknown sites |
| **B: money** | CREEM store, credit packs, checkout, webhook, credit account, debit on Accept, reversal, wallet | Sandbox store claimed; checkout tops up a credit account through the webhook | Idempotent debit on Accept; reversal on a forced failure; ledger screen | The three unknowns tried in the claimed store (storefront, affiliates, splits); licence key if time |
| **C: content and stage** | Proposal card, post writing per channel, video job and fallback file, DRAFT mark, publish, the script | Card renders from a fixture with a stored clip | Real post text; one real Higgsfield job timed; one channel publishes or opens a share link | Full run timed three times; slow-path fallbacks in place |

- **13:30** one path works end to end on fixtures: event, card, Accept, debit.
- **15:00** every fixture replaced by the real call where one exists.
- **15:30** feature freeze. Rehearse. Apply cuts.
- **16:30** done; the time to 18:00 is for the submission and the pitch.

**Cut order, first to go first:** Time Machine; revenue splits; affiliates; storefront; licence keys; TikTok and YouTube publishing; SELECT competitor table (show a stored one); live video generation (play the stored clip); live onboarding on a judge's URL (use the prepared workspace). **Never cut:** a Monitor-shaped trigger with one live Search, the proposal card, Accept debiting CREEM credits, one CREEM checkout with its webhook, and one way out of the product (a post or a share link).

## Open questions (all undecided)

None of the ten below is decided. Recommendations are proposals only.

Most consequential first. Each is a decision only the team can make.

1. **Who carries the cost of rejected videos?**
   - (a) We do: rejects are entirely free. Simplest promise, unknown margin.
   - (b) Preview first: the card shows the post plus a cheap low-resolution clip; the full render happens on Accept. Costs less per reject; adds a wait after Accept.
   - (c) Text first: the card shows the post and a storyboard; the video is made only on Accept. Cheapest; the card loses its visual moment.
   - (d) A small fee per proposal plus the accept price. Breaks "pay only for what is accepted".
   - **Recommendation: (b)** if a timed Higgsfield run shows a fast cheap model (OPEN), otherwise (a) for today and say the accept rate is unmeasured.
2. **Is the video on the stage card generated live or earlier?**
   - (a) Live inside the 90 seconds. (b) Submitted live, stored clip played, said aloud. (c) Stored clip only.
   - **Recommendation: (b)**, unless one timed run finishes in under 20 seconds.
3. **Whose startup is in the demo?**
   - (a) A judge names one live, for onboarding only, then the prepared workspace for the card. (b) Only a prepared one. (c) Only the judge's, everything live, no video.
   - **Recommendation: (a).** It gives the live proof and keeps the video.
4. **Which kind of trend triggers the first proposal?**
   - (a) A competitor move with a date (a shutdown, a price rise, a launch). Found reliably this morning: six dated shutdowns in one run.
   - (b) A community score (top post of the week in the customer's subreddit, Hacker News, Product Hunt). Readable when tested.
   - (c) General news or a viral format. Keenable cannot see what is going viral inside TikTok or X.
   - **Recommendation: (a) for the stage, (b) as the second watch type.** Do not promise (c).
5. **How far does publishing go today?**
   - (a) Really post on one or two channels, share links for the rest. (b) Share links only ("copy and open"). (c) All four live.
   - **Recommendation: decide once per-channel posting is checked (OPEN);** in any case one real post beats four promised ones.
6. **Which mode does the demo show, and what does yolo mode owe the owner?**
   - (a) Human in the loop only: a judge presses Accept. Safest; the judge takes part.
   - (b) Human Accept for the main moment, then the yolo switch is flipped with a visible cap and one post goes out by itself. Shows both; costs about ten seconds and needs a real posting channel.
   - (c) Yolo only: the agency reacts with nobody touching it. Most striking; nothing for a judge to press, and a wrong post on stage cannot be stopped.
   - **Recommendation: (b) if one channel really posts by 15:00, otherwise (a).**
   - Also decide: if the owner takes down a yolo post, is the credit returned (a reversal inside a time window), or is the cap the only protection? **Recommendation:** the cap only for today; say the take-down refund is planned.
7. **Subscription or not?**
   - (a) None: credits only, in line with the team's earlier pay-per-use decision. (b) A monthly retainer that grants credits, which adds a CREEM feature. (c) Free watching up to a limit, then a paid watch plan.
   - **Recommendation: (a)**, with (b) named as the later plan. Note the clash: the team asked to use more CREEM features, and also decided on pay per use; the newer statement ("pay only for what is accepted") wins.
8. **Which CREEM extras are attempted beyond credits and checkout?**
   - Candidates: storefront for the packs, licence key per accepted asset, affiliates for agencies, a split between founders.
   - **Recommendation:** spend ten minutes in a claimed test store first; then storefront and licence key; affiliates only if the switch works in test mode; the split in words only.
9. **Does the Moderation API go in?**
   - (a) Ask the CREEM desk now whether a product that generates marketing video must integrate it, and do what they say. (b) Integrate one moderation call on the video prompt regardless. (c) Leave it out and say so if asked.
   - **Recommendation: (a) now, (b) if they say yes or are unsure.**
10. **Name, and the line against Yorby.**
   - Options for the line: "the database is live", "we charge only for a yes", "we start from your competitors, not from a library". The name is open.
   - **Recommendation:** lead with "we charge only for a yes"; see Comparable for what Yorby does.


## Trend confidence score
Computed by our code, not by a model. Inputs: the number of independent sources, the date parsed from page text, and growth between our stored readings. The threshold value is OPEN.

## Higgsfield
Makes the video. Not a sponsor: it adds to the demo, not to the integration score. The API exists and is asynchronous. Generation time is unmeasured (OPEN). Cost is about $0.13 to $1.03 per 5-second clip (derived from listed per-second prices). If a clip cannot finish live, show a live submit and a pre-generated clip, and say so.

## Comparable
- **Yorby (VERIFIED, signed-in walkthrough read 2026-12-03):** "makes social media marketing easy". You browse a database of videos that are working for other startups and remix them to fit your brand. Setup is a content profile: product read from your website, an avatar, a demo video, content sources (the whole database and/or accounts you pick), notifications. Remixed posts land on a weekly content calendar. Edits by chat. Our difference: we read the live web and react to a trigger instead of remixing a stored database onto a calendar; accept or reject, or yolo mode with limits; pay only for what is accepted; not only video.
- GetCrux (YC launch page): turns competitor ads into ad creatives. ASSERTED, from the team brief.
- Exploding Topics and Spate (YC S18): sell the trend signal and stop there. ASSERTED, from the team brief.
- Intercom Fin: pay per resolution, the pay-on-accept precedent. ASSERTED, from the team brief.

## Honest limits
- Keenable sees public pages, not likes or views behind logins. "What people like" means public trend pages and scored lists, not sales.
- Keenable page dates are unreliable. Parse dates from the text.
- Trend-tracking sites already exist. Ours ends in made content and an accept-or-reject decision.
- Not today: analytics on how posts performed, more than one loop, any claim about sales or reach.
