# ROUND 3: research and product description (2026-12-03, written about 12:35 EET)

What this is: the product is decided: an AI marketing agency for startups. It tracks websites and competitors with Keenable, knows the customer's website, and when a trend comes up it makes the post or the video (Higgsfield) and proposes it; a human accepts or rejects; channels LinkedIn, X, YouTube, TikTok; pay only for what is accepted (CREEM). Ten sub-agents covered the public research and the offline sponsor docs. **Builders: read R3.5 (the product), R3.11 (the build sheet with the exact calls), then R3.6 (the ten decisions only the team can make).** R3.1 to R3.4 are the research; R3.8 to R3.10 are the confidence score, the cost per post, and the rules and judges. The team is reading the logged-in Yorby workspace; nothing here comes from a login. Tags: VERIFIED-TODAY = read on the page today; SNIPPET = search result only; FROM-MEMORY = not checked. Nothing was built, no account was created, no paid call was made.

**The seven findings that change the build**

1. **Yorby is a stored library, and it bills monthly.** About 4,950 hand-picked viral TikTok and Instagram posts, "2 new posts" a day, $50 a month for the library or $100 a month for 30 remixed posts. Nothing public says it watches the web, reacts to an event, or charges per accepted item. The team's line "like Yorby but the database is live" is accurate.
2. **The field is crowded, and one part of it is empty.** Of about 40 tools and YC companies read today, several watch trends or competitors and several have an approval step; none charges only for accepted output, and none was verified to watch the open web (they watch ad libraries or their own social data). Closest by function: Memoir (YC Spring 2026), which turns current events into posts with approval before publishing.
3. **Three of the four channels can be posted to today from the team's own accounts**: LinkedIn (as a member), X ($0.015 a post, no free tier) and YouTube. TikTok posts from a new app are forced private until an audit.
4. **A live video render does not fit 90 seconds.** The only timing found is Higgsfield's own blog: about 60 seconds for a 5-second clip at 720p, plus queue. Pre-generate, and fire a real submit on stage.
5. **"Steal videos" and a "Jensen Huang" video cannot be built as said** (R3.10). CREEM prohibits deepfake tools and content rippers outright, and Higgsfield requires consent for any real person. The compliant version keeps the speed: the trend is the signal, the content is original, no real faces.
6. **The trigger can be real on stage.** Keenable has a run-now call for a Monitor. But a new search monitor only matches pages crawled after it was created, so the monitors must be created at the start of the build (R3.11).
7. **Video is nearly the whole cost.** A text proposal costs about $0.02 at listed prices; a 5-second clip adds $0.13 to $0.63. Making the video only after Accept is the cheap path (R3.9). A sub-agent's honest score for the idea is about 59 of 100, with creativity the weakest criterion at 8 of 20 (R3.10).

## R3.1 Yorby teardown

Public pages read today by a sub-agent; signed-in walkthrough read by the team (marked SIGNED-IN, VERIFIED-TODAY by the team).

| | What Yorby says or does | Source and tag |
|---|---|---|
| **What it is** | "The viral content database for startup marketing". "Search viral TikTok and Instagram posts from software brands. Filter by niche, format, date, views, and likes, then copy what already works." | https://www.yorby.ai VERIFIED-TODAY |
| **Signed-in headline** | "Yorby makes social media marketing easy. Browse our database for what videos are working for other startups and remix the videos to fit your brand." Picture: the original that went viral, then the Yorby remix for your brand. | SIGNED-IN |
| **Who it is for** | Startups and software or app brands. No named customers on the homepage. | https://www.yorby.ai VERIFIED-TODAY |
| **Onboarding** | "Create a content profile": a wizard of Product, Avatar, Demo video, Content sources, Notifications. Paste the product website: "We read it and fill in the fields below. You can edit everything." Fields: product name, what it does, target audience, dream outcomes. Pick an AI-generated or uploaded avatar. Upload a short demo clip: "Hook + Demo posts play it right after a hook that already went viral." | SIGNED-IN |
| **Where content comes from** | "Posts can come from the whole content database, from accounts you pick, or both. Yorby remixes each one for your product and puts it on your calendar." The database is "on by default"; "accounts you pick" (for example a competitor's handle) is optional. | SIGNED-IN |
| **The database** | "4,951 posts", three formats it can remake: Hook + Demo 2,304, Text on Screen 1,318, Carousel 1,329. "Picked by Yorby from software app brands on TikTok and Instagram." "2 new posts arrive Daily". How they are collected is not stated. | https://www.yorby.ai/viral-content-database VERIFIED-TODAY |
| **Output** | A weekly Content Calendar. "Unlimited edits. Just ask in chat." Edits "never use credits or posts". "Yorby starts filling your calendar right after." | SIGNED-IN |
| **Channels** | TikTok and Instagram. LinkedIn and X are not mentioned anywhere read. Whether it publishes for the user or only fills a calendar is not stated publicly. | VERIFIED-TODAY |
| **Price** | Viral Library $50/month; Yorby Posts $100/month for 30 posts; 3-day free trial. Credits exist: purchases "final and non-refundable". An older sold-out AppSumo deal: lifetime tiers from $69, a video "roughly 60-80 credits". | https://www.yorby.ai , https://www.yorby.ai/refund , https://appsumo.com/products/yorby/ VERIFIED-TODAY |
| **Team, funding** | Legal entity "YK Labs Inc". Founders named on AppSumo as Andrew and Thomas; founded date given there as 1 December 2025. Los Angeles, pre-seed: SNIPPET. No funding amount found. | VERIFIED-TODAY except where marked |
| **YC?** | No evidence. `ycombinator.com/companies/yorby` and `/yorby-ai` both returned 404 today, and a search found nothing. A 404 is not proof of absence. | VERIFIED-TODAY (the 404s) |
| **Reviews** | AppSumo: 3.4 from 10 reviews, 208 bought; its summary notes "concerns about credit consumption and minor workflow hiccups". Nothing found on Product Hunt, Reddit, Trustpilot or G2 in one search. | https://appsumo.com/products/yorby/ VERIFIED-TODAY |

**What Yorby does not do, from the evidence:** it does not watch the live web or competitors' websites (it tracked TikTok and Instagram accounts in the older AppSumo version); it does not react to a news event (the trigger is the user, or a calendar being filled); it has no stated accept-or-reject queue; it charges monthly plus credits whether or not a post is used; it does not cover LinkedIn or X; it makes video and carousels only.

**What to copy from it:** the paste-a-URL profile that fills itself and stays editable; competitors picked as sources; the "hook, then your own demo clip" video format; edits by chat that cost nothing.

**What is ours:** the source is the web this hour, not a stored library; a trigger starts the work, not a calendar; accept or reject (or owner-set limits) with payment only on accept; posts as well as video; LinkedIn and X as first channels.

## R3.2 Competitor map

Prices as the vendor pages showed them today, read through a summarising fetch tool; "not read" means the page did not say. All rows VERIFIED-TODAY unless marked.

**AI social and content tools**

| Tool | Watches trends or competitors? | Approval step | Publishes | Price | 
|---|---|---|---|---|
| Blaze https://www.blaze.ai/pricing | Nothing stated | "You review, approve, and direct every step" | Yes, autoposts | $79 or $149 a month; credits spent on generation (a video is 15 credits) |
| Predis.ai https://predis.ai/pricing/ | Competitors' Facebook and Instagram pages | "Approval Workflow Tools" | Yes, incl. LinkedIn, YouTube Shorts, TikTok, X | $19, $40, $212 a month plus credits |
| Hootsuite https://www.hootsuite.com/plans | "Discover trending topics", competitor benchmarks, from social listening | On higher plans | Yes | $99 to $399 per user a month |
| Hypefury https://hypefury.com/pricing/ | Keyword listener on Reddit, YouTube, LinkedIn, X; drafts replies | Not stated | Yes | $19 or $39 a month |
| Taplio https://taplio.com/pricing | Its own library of viral LinkedIn posts | Draft sharing | LinkedIn only | $39 to $199 a month |
| Tweet Hunter https://tweethunter.io/pricing | Its own library of viral posts on X | Not stated | X only | $29 or $49 a month |
| Ocoya https://www.ocoya.com/pricing | Nothing stated | Not stated | Yes, many channels | $29 to $199 a month; "1 credit per post", a failed post costs nothing |
| Buffer https://buffer.com/pricing | Nothing | Team plan | Yes, 11 channels | Free up to 3 channels; $5 or $10 per channel a month |
| Jasper https://www.jasper.ai/pricing | Not ongoing | Status labels | No social publishing stated | $69 per seat a month |
| Copy.ai https://www.copy.ai/prices | Not ongoing | Not stated | Not stated | $29 a month; $1,000 a month and up for workflows |
| Hostinger social agent https://www.hostinger.com/social-media-ai-agent | Nothing | "Nothing goes live until you say so." | Instagram, Facebook, LinkedIn | $6.99 to $9.99 a month |
| Okara "AI CMO" (third-party article only) | Reddit, Hacker News, own site | Not stated | X, Reddit, Hacker News | "$99/month" per the article |
| NoimosAI, TrendJack | Claimed: social conversations, competitor monitoring, trend alerts | not read | not read | SNIPPET only |

**AI video and ad tools**

| Tool | Watches trends or competitors? | Approval step | Publishes | Price |
|---|---|---|---|---|
| Creatify https://creatify.ai/pricing | "Competitor Ad Tracker" (3 to 10 competitors), "Trending Ads Library" | For ad spend, not creative | Meta, Google, TikTok and more | $10 to $136 a month plus credits |
| GetCrux https://www.getcrux.ai/pricing | "Competitor Insights", "Organic Social Trends" | Not mentioned | Not stated | "$1,500" a month |
| Virlo https://virlo.ai/pricing | Yes, trend intelligence is the product | n/a | No: alerts to Slack and others | $49, $199, $499 a month |
| AdCreative.ai https://www.adcreative.ai/ | Competitors' best ads | not read | Ad platforms | $39 or $249 a month |
| Opus Clip https://www.opus.pro/pricing | "Real-time trend analysis" on the Business plan; re-cuts existing video only | not read | Yes | $15 or $29 a month |
| Icon https://icon.com/pricing | Competitors as an input | Customer reviews 6 scripts before paying | Meta | $1,000 a month for 6 human-made ads |
| HeyGen, Captions, Topview, Arcads, Poppy | Not stated on the pages read | not read | Mostly export only | $29 to $280 a month; Arcads price not read |

**Y Combinator companies (company pages read today)**

| Company | One line as written | Watches | Approval | Batch as read |
|---|---|---|---|---|
| Memoir https://www.ycombinator.com/companies/memoir | Launch post: social posts, demo videos and ads from the real product | Turns "relevant current events into advertisements" | Posts go out only after the user approves | Spring 2026 |
| Uplane https://www.ycombinator.com/companies/uplane | "Replace marketing agencies with AI" | Competitors' ads and real-time market trends | User picks favourite ads | Fall 2025 |
| Revnu https://www.ycombinator.com/companies/revnu | "Your AI growth hire." | Its own results | "You approve the work that needs your judgment" | Spring 2026 |
| Kuli https://www.ycombinator.com/companies/kuli | "AI coworker for marketing teams at the largest consumer brands" | Social videos, trends, competitor strategies | Pings the marketer | Spring 2026 |
| Kaya https://www.ycombinator.com/companies/kaya | "Marketing agency for startups: 10x cheaper, better and faster" | Competitor ads in a free plan | Human marketers review | Summer 2021 |
| Bluma, InstaAgent, CharacterQuilt, Rankai | Short-form video ads; persona campaigns; campaign deployment; SEO on autopilot | Partly | Not stated | Fall 2025 to Spring 2026; Rankai Summer 2023 |

**Where the gap is.** Half-open.
- **Taken:** drafting posts and video, approval before publishing, autoposting, competitor ad tracking, trend feeds from social data.
- **Contested:** an event-triggered proposal. Memoir's launch post says it; Uplane says "real-time market trends"; neither gives detail.
- **Open, on everything read today:** charging only for accepted output (every price is monthly, per seat, per channel or per generated credit; a vendor study of 31 schedulers found the same, https://www.blotato.com/research/social-media-agent-pricing), and watching the open web tied to the customer's own website.
- **So the pitch should not be "AI makes your posts".** It is "nobody else charges only for a yes, and nobody else starts from the live web".
- **Precedent to cite:** Kaya for "marketing agency for startups" (YC Summer 2021), Memoir for the function (YC Spring 2026), Intercom Fin for pay per outcome ($0.99 per resolution, round 2).

## R3.3 Posting: what is possible by 16:30

**Official APIs for a brand-new app** (official docs read today; no app was created and nothing was posted).

| Channel | Call | A new app today | Limit | Cost |
|---|---|---|---|---|
| **LinkedIn** | `POST https://api.linkedin.com/v2/ugcPosts` (newer: `/rest/posts`), media through `/v2/assets?action=registerUpload`; scope `w_member_social` | **Yes, as a member**, public. The "Share on LinkedIn" product is self-serve. | Posting as a company page needs a reviewed API, legal entities only. 150 requests per member a day. | No price stated |
| **X** | `POST https://api.x.com/2/tweets`; media through `/2/media/upload/initialize`, `/append`, `/finalize` | **Yes, after buying credits.** No review step on the pages read. | No free tier on the pricing page | "$0.015 per request" to create a post; "$0.200" if the post contains a URL |
| **YouTube** | `videos.insert` at `POST https://youtube.googleapis.com/upload/youtube/v3/videos`; scope `youtube.upload` | **Yes, public or unlisted.** Since 2 November 2026 "unverified API projects are no longer restricted to private viewing mode". | Video only. About 100 uploads a day. The rule is a month old: test once. | Free |
| **TikTok** | `POST https://open.tiktokapis.com/v2/post/publish/video/init/` | **Private only.** "All content posted by unaudited clients will be restricted to private viewing mode"; the account must be private. | 5 users per 24 hours unaudited; no audit duration stated | No price stated |

From memory, not checked today: that LinkedIn grants the product instantly, and that a Google app in testing mode works only for listed test users.

**Aggregators (one API, no per-platform app).** Vendor pages read today; nobody signed up, so "same-day key" is what the pages say, not something tested.

| Service | LinkedIn / X / YouTube / TikTok | Free or trial | Paid | Note |
|---|---|---|---|---|
| **Post for Me** https://www.postforme.dev | yes / yes / yes / yes | Not stated | "$10/mo", up to 1,000 posts | Says its own credentials are already approved on all four, including "officially passed TikTok's content audit". SDKs in five languages. Its API reference did not render: check the path before coding. |
| **Upload-Post** https://upload-post.com | yes / yes / yes / paid only | 10 uploads a month, "No credit card required", full API | $24/mo | `POST https://api.upload-post.com/api/upload_text`, header `Authorization: Apikey <key>`, form fields `title`, `user`, `platform[]=linkedin`, `platform[]=x`. Has an MCP server. |
| **Zernio** (was Late) https://zernio.com | yes / paid per post / yes / yes | "The first 2 accounts are free, no credit card required" | $6 per account a month | X needs a funded balance ($0.015 a post). Hosted MCP server. |
| Postiz, Buffer, Ayrshare, Blotato, Publer, Metricool | mixed | Postiz 7-day trial; Buffer API on the free plan | Ayrshare from $149/mo | Buffer needs one call per channel; Blotato's trial ends when a key is made; Publer and Metricool gate the API to higher plans. |

**Recommendation for today:** post for real on **LinkedIn and X from the team's own accounts**. Two routes, and the choice is the team's (R3.6, question 5): the official APIs (no fee for LinkedIn, cents for X, two OAuth flows to build), or one aggregator (Post for Me at $10 covers all four with one call, if its sign-up gives a key at once; Upload-Post is free without TikTok). Show YouTube only if one test upload works by 14:30; show TikTok as "copy and open" unless the aggregator posts it publicly in a test. Keep "copy and open" as the fallback for every channel, so a failed call on stage costs nothing. Note the X price: a post with a link costs thirteen times a post without, so put the source link in a reply or on the card, not in the post.

## R3.4 Higgsfield and a fallback

All from https://docs.higgsfield.ai/llms-full.txt and https://higgsfield.ai/higgsfield-api , read today. No generation call was made: every unauthenticated probe returned 401, and no free credit without a card was found.

**The calls**

```bash
# text to video
curl --request POST \
  --url https://api.higgsfield.ai/minimax/h3/text-to-video \
  --header "Authorization: Key ${HF_API_KEY_ID}:${HF_API_KEY_SECRET}" \
  --header "Content-Type: application/json" \
  --header "Idempotency-Key: ${IDEMPOTENCY_KEY}" \
  --data '{ "prompt": "...", "duration": 5, "aspect_ratio": "9:16" }'

# image to video: same, at /minimax/h3/image-to-video, plus "image_url": "https://..." (a public URL)
```

- Submit returns `{"status":"queued","request_id":"...","status_url":"https://api.higgsfield.ai/requests/<id>/status","cancel_url":"...","expires_after":604800}`.
- Poll `GET <status_url>` with the same header until `completed`, `failed`, `nsfw` or `canceled`; the file is at `video.url`. Start at 2 seconds, back off to 10, stop at 300.
- Or pass `?hf_webhook=<url-encoded https address>`; it is signed with Standard Webhooks headers.
- Fields for `minimax/h3`: `prompt` (required), `duration` 5 to 15, `aspect_ratio` (`9:16`, `16:9`, `1:1` and others), `aigc_watermark` (boolean).
- SDKs: `pip install higgsfield-client` (`higgsfield_client.subscribe("minimax/h3/text-to-video", arguments={...})`) and `npm install @higgsfield/client`.
- Other documented paths: `kling-video/v3.0-turbo/text-to-video`, `pixverse/v6/text-to-video`, `lightricks/ltx-2.5/text-to-video/fast` (durations 6, 8, 10 only), `alibaba/wan-3.0/text-to-video`. Which of them a new account may call is not stated; check the Console.
- Files are deleted after seven days: download on completion.

**Time.** The API docs state none. Higgsfield's own blog gives 30-day medians (read through a summariser): Kling 720p 5 s about 60 s; Kling 720p 8 s about 77 s plus 10 s queue; WAN about 85 s; Kling 1080p 8 s about 191 s; Seedance 720p 8 s about 206 s (https://higgsfield.ai/blog/how-long-ai-video-generation-takes). It names 01:00 to 08:00 UTC as the busiest window; the pitch at 18:15 Helsinki time is outside it. No independent measurement exists; the team must time one call per candidate model.

**Cost of a 5-second clip** at today's listed per-second prices (the page shows a sale banner, so some may be promotional): MiniMax H3 Lite or PixVerse 6 $0.125; Kling 2.5 $0.1575; Wan 3.0 $0.1875; H3 Highspeed $0.20; Kling 3.0 $0.357; Kling 4.0 $0.6285. Which price the single documented `minimax/h3` endpoint bills at was not found; an estimate endpoint exists (`/estimate/<endpoint-id>`, needs a key).

**Fallback: fal.ai**, model H3 Max Turbo. `POST https://queue.fal.run/minimax/h3-max-turbo/text-to-video`, header `Authorization: Key $FAL_KEY`, body `{"prompt":"...","duration":5,"resolution":"480P","aspect_ratio":"9:16","prompt_expansion_mode":"disabled","enable_safety_checker":true}`; use the `status_url` and `response_url` it returns; the file is at `video.url`. Price on the model page: $0.025, $0.04, $0.08 per second at 480p, 768p, 1080p ($0.125 to $0.40 for 5 s); the general pricing page says $0.015 per second for the same model, unresolved. No generation time and no card-free credit stated.

**For the stage:** pre-generate one clip per demo trend in the final aspect ratio and store it ourselves; on stage fire the real submit, show the `request_id` and `queued`, and play the stored file, saying so.

## R3.5 Product description (for product.md)

Working name in the brief: "AI agency AI". No name is chosen here (R3.6, question 10).

### Positioning line

**The marketing agency that watches your market live: when something moves, the post or the video is already made, and you pay only for what you approve.**

The team's words: "an AI agency that never sleeps and reacts in real time."

The pitch line: **"We are faster than your competitor. A trend has to be copied fast, and by the time a human agency has a brief, it is over."**

One sentence for a judge: "A startup has no time to watch its competitors and no agency budget; we watch the web for it, make the content at the moment it matters, and charge only for a yes."

### User journey, screen by screen

| # | Screen | What the user sees and does | Behind it |
|---|---|---|---|
| 1 | **Start from a URL** | Pastes the company website. "We read it and fill in the fields. You can edit everything." Fields: product name, what it does, target audience, tone of voice, three to five competitors, the topics worth watching. Optional: upload a short demo clip or a screenshot of the product, used after the hook in videos. No avatar step: we do not put faces in videos (R3.10). The user corrects anything wrong and confirms. | Keenable Fetch with a prompt on the site (measured this morning: 1.3 to 8 s per page); Keenable Search for competitors; an LLM writes the profile. A CREEM customer and a credit account are created for the workspace. The shape is copied from Yorby's wizard (R3.1), minus the avatar. |
| 2 | **Watch list** | Three groups: competitor pages (pricing, blog, changelog), topics (search phrases), communities (a subreddit's top of the week, Hacker News front page, Product Hunt weekly). Each row shows when it was last checked and what it last found. Add or remove a watch. | One Keenable Monitor per watch, each with a signed webhook to us. We store the first reading ourselves, because change over time is not readable from the web (round 2, lens 7). |
| 3 | **Trend feed** | A dated list of what moved: "Competitor X raised prices", "Tool Y shuts down on 31 December", "your topic is the top post of the week". Each item shows its sources and one of two states: proposed, or not proposed with the reason ("one source only", "date is in the past", "not about your market"). | Monitor webhook, then a Search for a second source, then a Fetch to re-read the claim. The date is parsed from the page text, because `published_at` is unreliable (measured). The refusals stay visible on purpose. |
| 4 | **Proposal card** | Left: the evidence, dated and linked, with the confidence score and what it is made of (R3.8). Middle: the content, a post written per channel and, where a video fits, a short clip, both marked DRAFT. The video format is "hook, then your demo": a generated hook of about five seconds, followed by the customer's own demo clip. Right: the price in credits, "Accept", "Reject", and an edit box ("make it shorter", "less salesy"); edits are free. | An LLM writes the post from the brand profile plus the evidence. Higgsfield makes the hook (R3.4); the demo clip is the customer's upload, so no product footage is invented. Nothing has been charged. |
| 5 | **Accept or reject** | Reject: the card closes, the balance does not move, and the reason is asked in one click ("off brand", "not interesting", "wrong facts") so the next proposals improve. Accept: the credits are debited, the DRAFT mark goes, export and publish unlock. | CREEM credit debit with the proposal id as idempotency key, so a double click charges once. If publishing or the final render fails, the debit is reversed. |
| 6 | **Publish** | Per channel: "Post now" where the channel is connected, otherwise "Copy and open" with the text and the file ready. The published link comes back onto the card. | R3.3 says what is realistic today for each channel. |
| 7 | **Wallet** | Balance, a ledger line per accepted item (with the reversal shown when one happened), "Top up" opening a CREEM checkout, and the list of rejected proposals at zero cost. | CREEM checkout for credit packs; `checkout.completed` webhook, verified on the raw body, credits the account. |
| 8 | **Mode switch** | One switch: "I approve each one" or "Yolo". Yolo opens the limits: a daily credit cap, the channels it may post to, the kinds of trend it may react to, and whether video is allowed. A counter shows today's spend against the cap. | The cap is checked before every debit. When the cap is reached, or a signal falls outside the limits, the proposal waits for a human instead. |

### What is automatic and what is human

- **Automatic:** reading the website, proposing competitors and topics, watching, finding the second source, refusing weak signals, writing the post, making the video, pricing the proposal, debiting on accept, reversing on failure.
- **Human, always:** confirming the brand profile, choosing the mode, and setting the limits.
- **Human or automatic, by mode:** the yes on each proposal, and the click that publishes.

### Two modes

| | **Human in the loop** (the default) | **Yolo** |
|---|---|---|
| Who says yes | A person presses Accept on each proposal | The owner says yes in advance, inside limits they set |
| Limits | None needed: nothing happens without a click | Daily credit cap; channel list; kinds of trend; video on or off |
| What is charged | One debit per Accept; rejects are free | One debit per post it publishes; nothing is charged for proposals it holds back |
| Outside the limits | Not applicable | The proposal waits in the queue for a human |
| After the fact | Not applicable | Every auto-post is listed with its evidence and can be taken down from the card; whether that returns the credit is the team's call (R3.6, question 6) |
| What it is for | Brand-sensitive channels, and the first weeks | Speed: the reaction is out while the trend is still moving |

In human mode nothing is posted without a person pressing a button; that is the answer to "what if it posts something wrong", and it is the same approval-gate pattern one judge uses in his own repository (round 2, lens 5, judge notes). In yolo mode the answer is the cap and the channel list. "Pay only for what is accepted" holds in both: in yolo mode the acceptance is the standing rule the owner wrote, and the cap is the most it can ever cost in a day.

### "Steal like an artist": where the line is

- **Copied:** the format of a trend (a hook-then-demo structure, a carousel pattern, a kind of joke), its timing (react the same day), and the fact that it is working.
- **Never copied:** someone else's footage, music, text, logo, product name used as if it were ours, or a real person's face or voice. Every video is generated from our own prompt and the customer's own assets; every post is written new; a competitor is named only where the claim is true and has a source on the card.
- **Why it is a hard line and not a preference:** CREEM prohibits "unauthorized products and content for which you do not hold the required licenses, intellectual property rights, or resale rights" (llms-full.md:26677). We sell these assets to the customer, so an asset built on someone else's material would be exactly that.
- **In the product:** the card shows the trend it follows as a source link, never as an embedded copy; the generation prompt never contains a competitor's clip or text to reproduce; and a proposal that could only work by reusing someone's material is refused with that reason shown.

### Data model in one paragraph

A **Workspace** holds the site URL, the brand profile, the CREEM customer id, the credit account id, the mode (human or yolo) and the yolo limits (daily credit cap, channels, trend kinds, video on or off). It has many **Watches** (kind: competitor page, topic search or community; the Keenable monitor id; the last reading). A Watch produces **Signals** (the webhook payload, the sources, the date parsed from text, a relevance score, and a status of proposed or refused with its reason). A proposed Signal has one **Proposal** (the post text per channel, the video job id and file, the price in credits, a status of draft, accepted, rejected or published, and the idempotency key). An accepted Proposal has one **Ledger entry** (the CREEM transaction id and, if reversed, the reversal id) and one **Publication** per channel (the channel, the post link or the share link, the time).

### How each Keenable feature is used

| Feature | Use | In the core loop? |
|---|---|---|
| **Monitors** | The trigger. One per watch, signed webhook. The shortest schedule is 10 minutes, but a run can be started on demand: `POST /v1/monitors/{id}/trigger` (06-monitors-webhooks.md:704). So the stage trigger can be real: a page monitor on a page we control, edited on stage, then triggered. A new search monitor only matches pages crawled after it was created ("minutes to hours later"), so **create the monitors at the start of the build, not at the end**. Free, up to 100 active. Page monitors "are being rolled out" and may return 400: test first. | Yes |
| **Search** | Finding competitors at onboarding; the second source for every signal; the one live call a judge sees (under a second, measured). | Yes |
| **Fetch** | Reading the customer's website into the brand profile; re-reading a competitor page before a claim goes into a post. Fetch with a prompt gave a usable price on only 2 of 8 vendor pricing pages this morning, so price claims need a second source. | Yes |
| **SELECT** | The competitor table at onboarding: name, positioning, price, latest launch, one source per cell. This is the "live database" in "like Yorby but the database is live". Seconds to minutes per query and untested by us, so it runs at onboarding or the night before, never inside the 90 seconds. | Stretch; cached for the stage |
| **Time Machine** | "What did this competitor's page say a month ago": the before and after inside a proposal. Early access, returns 403 until Keenable enables it. | Deliberately not in the core; use only if enabled at the desk |

### How each of the eight CREEM features is used

| Feature | Use | Status |
|---|---|---|
| **Credits** | The whole business model. Top-up by checkout; debit on Accept; reverse on failure; ledger in the wallet. | Core. Usable in test mode (PR 1 notes). |
| **Storefront** | The credit packs are listed on the CREEM storefront, which serves as the pricing page ("a storefront instead of a website", from CREEM's extra-points slide). | Stretch 1. A dashboard switch with no API; behaviour in test mode unknown. |
| **Licence keys** | Each accepted item gets a key: the usage licence for that asset and the ticket for downloading the clean file. | Stretch 2. Usable in test mode. The clean-file gate is our code. |
| **Affiliates** | Freelance marketers and agencies refer startups with a `?ref=` link and earn on their top-ups: the natural channel for an agency product. | Stretch 3. The programme is created in the dashboard; test mode unknown. |
| **Revenue splits** | Each top-up is split between the three founders ("a split pays the whole team"). | Stretch 4. Needs a verified store; test mode unknown. Likely words only today. |
| **Subscriptions** | Deliberately not in the core: the promise is "pay only for what you accept", and the team's earlier decision was pay per use (docs/DECISIONS.md). A possible later plan: a monthly retainer that grants credits. | Not used unless the team decides otherwise (R3.6, question 7). |
| **MCP** | Build-time: the agent creates the store's products and checkout through the hosted MCP. It has no tools for credits or licences (PR 1 notes), so the runtime uses the API. | Build-time only. |
| **CLI** | The seed script: store, credit-pack products and webhook in one command, so the demo store can be rebuilt in a minute. | Build-time only. |

One rule outside the eight: CREEM's restricted list says generative video products "must integrate Customer Credits and the Moderation API" (llms-full.md:26709), and the docs say every generation is screened and each credit spend carries the result id (llms-full.md:17202-17208). We generate video, so plan for it: one call, `POST /v1/moderation/prompt` with the video prompt, returns `decision` (`allow`, `flag`, `deny`) and an `id`; a `deny` becomes a refusal shown in the feed; the `id` goes on the debit as `moderation_id`. It is one more CREEM feature doing real work, and it is part of the answer on ethics. Confirm with the CREEM desk (R3.6, question 9).

### Pricing structure (no numbers invented)

- Watching and proposing are free to the customer. Rejects are free.
- A price per accepted item, in credits, by type: a text post costs less than a post with video. The two values are the team's to set.
- Credits are bought in packs through CREEM checkout. Pack sizes and prices are the team's to set.
- Our cost floor per proposal is known only in part: a 5-second clip costs about $0.13 to $1.03 at Higgsfield's listed per-second prices (derived in round 2), and CREEM takes 3.9% + $0.40 per top-up. We pay for the videos that get rejected; the accept rate is unknown, so the margin is unknown. Question 1 in R3.6 is how to carry that.

### The 90-second demo

| Time | On screen | Live or not |
|---|---|---|
| 0:00-0:08 | "Startups cannot watch their market and cannot afford an agency. Ours watches for them and charges only for a yes." | |
| 0:08-0:22 | A judge names a startup's website. The profile appears: what it sells, to whom, competitors. | Live: Fetch and Search |
| 0:22-0:30 | The prepared workspace. A trigger arrives. First choice: real, from a page monitor on a page we control, changed a moment ago and started with the run-now call. Fallback: a recorded event, signed fresh and replayed, said aloud. A live search beside it shows the same news, dated. | Real if rehearsal shows the run returns in a few seconds; otherwise replayed and said so. Search live. |
| **0:30-0:52 ★ THE MOMENT** | **The proposal card builds: the dated sources, the post, and the video playing, marked DRAFT; price in credits; Accept and Reject.** | Post live; video per R3.4 (pre-generated unless measured fast enough) |
| 0:52-0:58 | A weaker card is rejected: the balance does not move. One more shows "one source only: not proposed". | Live |
| 0:58-1:12 | The judge presses Accept. Credits are debited, DRAFT disappears, the post goes out on one channel and its link returns to the card. | Live; channel per R3.3 |
| 1:12-1:25 | Wallet: the ledger line; a teammate's phone tops up through CREEM checkout with the test card; the signed webhook raises the balance. | Live, test mode, labelled TEST |
| 1:25-1:30 | "Speed is ours. Taste stays yours." | |

If the team chooses to show yolo mode (R3.6, question 6): at 1:12 the switch is flipped, the daily cap is visible, and a second proposal publishes itself and debits inside the cap; the top-up moves to the questions.

What to say before being asked: the trigger is a replay, payments are test mode, and the clip was rendered earlier if it was.

### Build split for three people, ending 16:30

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

## R3.6 Open questions for the team

Most consequential first. Each is a decision only the team can make.

1. **When is the video made, and so who carries the cost of rejects?** (R3.9: a text proposal costs about $0.02, a 5-second clip $0.13 to $0.63 more.)
   - (a) Before the decision, on every proposal: the card always has its clip; we pay for every rejected video.
   - (b) Text and one generated still on the card ($0.02); the video renders only on Accept, about a minute. Cheapest; "being cheap is important" points here.
   - (c) A cheap low-resolution clip on the card; the full render on Accept. In between.
   - (d) A small fee per proposal. Breaks "pay only for what is accepted".
   - **Recommendation: (b) as the product rule; the stage card carries a clip made earlier, said aloud.**
2. **Is the video on the stage card generated live or earlier?**
   - (a) Live inside the 90 seconds. (b) Submitted live, stored clip played, said aloud. (c) Stored clip only.
   - **Recommendation: (b)**, unless one timed run finishes in under 20 seconds.
3. **Whose startup is in the demo?**
   - (a) A judge names one live, for onboarding only, then the prepared workspace for the card. (b) Only a prepared one. (c) Only the judge's, everything live, no video.
   - **Recommendation: (a).** It gives the live proof and keeps the video.
4. **Which kind of trend triggers the first proposal?**
   - (a) A competitor move with a date (a shutdown, a price rise, a launch). Found reliably this morning: six dated shutdowns in one run.
   - (b) A community score (top post of the week in the customer's subreddit, Hacker News, Product Hunt). Readable, measured in round 2.
   - (c) General news or a viral format. Keenable cannot see what is going viral inside TikTok or X.
   - **Recommendation: (a) for the stage, (b) as the second watch type.** Do not promise (c).
5. **How far does publishing go today, and by which route?**
   - (a) LinkedIn and X through the official APIs from the team's own accounts; "copy and open" for the rest. No fee beyond cents on X; two OAuth flows to build.
   - (b) An aggregator: Post for Me at $10 a month for all four, or Upload-Post free for three. One call; depends on a sign-up nobody has tried.
   - (c) "Copy and open" only. Nothing can fail; nothing is really posted.
   - **Recommendation: try (b) for fifteen minutes; if no key and no test post by then, (a) for LinkedIn only.** One real post beats four promised ones. Someone must also decide whose accounts the demo posts from.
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
   - **Recommendation: (b), and ask as well.** The docs read as "required" for a product that generates video, and it is one call.
10. **Name, the word "agency", and the lead line.**
   - The word: (a) "AI marketing agency" as the team says it; (b) "marketing software that works like an agency"; (c) no "agency" at all. CREEM restricts "services of any kind, including marketing", so (a) invites "would we approve this merchant?" from a CREEM judge.
   - The lead line: "we charge only for a yes"; "the database is live"; "faster than your competitor".
   - The name is open; it may not contain an AI model's brand name (CREEM rule).
   - **Recommendation:** (b), lead with "we charge only for a yes", and never say "steal" on stage.

## R3.7 Team-call inventory

The ten questions in R3.6 are the calls. The inventory is not empty.

In one line each: (1) when the video is made and who pays for rejects; (2) live or stored clip on stage; (3) whose startup is in the demo; (4) which kind of trend triggers the first proposal; (5) how far publishing goes and by which route, and from whose accounts; (6) which mode the demo shows, and whether a taken-down yolo post is refunded; (7) subscription or not; (8) which CREEM extras are attempted; (9) the Moderation API; (10) the name, the word "agency" and the lead line.

Not a question, because the rules decide it: no third-party footage, music or text, and no real person's face or voice, in anything the product makes (R3.10).

## R3.8 Trend confidence score

Built only from what Keenable returns or what we store ourselves. Four parts, 100 points.

| Part | What is measured | Where it comes from | Points |
|---|---|---|---|
| **Sources** | Independent sites reporting the same event (different registered domains; the first source excluded with `exclude_domains`) | Search with `published_after` | 1 source: 0. 2: 25. 3: 35. 4 or more: 40 |
| **Recency** | Age of the event, from a date parsed out of the page text. `published_at` is not trusted (measured this morning: stale pages carry fresh dates) | Fetch with a prompt asking for the date and the sentence that states it | Under 24 h: 30. Under 72 h: 20. Under 7 days: 10. Older or no date: 0 |
| **Movement** | Growth between two of our own stored readings: a community score that rose, or new pages from a Monitor since the last run. For a Monitor event, Keenable's own `importance` (3 to 5) is used on the first reading | Monitor results; our store of earlier readings | Rising across two readings, or importance 5: 20. Importance 4: 10. Flat or unknown: 0 |
| **Fit** | Does it concern this customer's market? A model's judgement against the brand profile, shown as such | LLM, with the reason in one line | 0 to 10 |

**What the number means**

| Score | Human mode | Yolo mode |
|---|---|---|
| Under 50 | Not proposed; shown in the feed with the reason | Not proposed |
| 50 to 79 | Proposed | Held for a human |
| 80 and over | Proposed, marked "act now" | Posted, inside the cap and the channel list |

**Hard stops, whatever the score:** one source only; no date found in the text; a deadline that is already past; a CREEM moderation `deny`; anything that would need someone else's footage, music or text, or a real person's face or voice.

The thresholds 50 and 80 are starting values. Nothing today calibrates them: there is no record yet of which proposals a customer accepted. Say so if asked, and say that the reject reasons are what will tune them.

## R3.9 Cost per post

Listed unit prices only. The counts of calls and tokens are assumptions and are marked; nothing was measured.

| Item | Listed price | Source |
|---|---|---|
| Keenable search or fetch | $4 per 1,000 ($0.004 each) after 100,000 free requests a month | notes/sponsors/docs/keenable/10-pricing-credits-billing.md:400-402 |
| Keenable Monitors | Free for now, up to 100 | notes/sponsors/keenable.md |
| Keenable SELECT | $0.10 per successful query | same |
| Claude Haiku 5.5 | $0.10 per million input tokens, $0.50 per million output | https://platform.claude.com/docs/en/about-claude/pricing VERIFIED-TODAY |
| Claude Sonnet 5.5 | $2 per million input, $10 per million output | same page, VERIFIED-TODAY |
| One image (fal FLUX.1 schnell) | $0.003 per megapixel | https://fal.ai/pricing VERIFIED-TODAY through a summariser |
| Video, cheapest listed (Higgsfield MiniMax H3 Lite, PixVerse 6) | $0.025 per second | R3.4 |
| Video, premium (Higgsfield Kling 4.0) | $0.1257 per second | R3.4 |
| X post | $0.015; $0.200 if it contains a URL | R3.3 |
| LinkedIn, YouTube | No listed price | R3.3 |
| CREEM | 3.9% + $0.40 per top-up | notes/sponsors/creem.md |

**Assumptions for one proposal:** 1 monitor event; 2 searches and 2 fetches; one model call of 6,000 tokens in and 1,200 out for a post in four channel variants; one image of one megapixel; one 5-second clip; no retries.

| Path | Sum | Cost per proposal | Inside Keenable's free allowance |
|---|---|---|---|
| 1. Text only (Haiku 5.5) | 4 × $0.004 + $0.0012 | **$0.017** | $0.001 |
| 2. Text plus one image | + $0.003 | **$0.020** | $0.004 |
| 3. Text plus 5 s video, cheapest model | + 5 × $0.025 | **$0.142** | $0.126 |
| 4. Text plus 5 s video, Kling 4.0 | + 5 × $0.1257 | **$0.646** | $0.630 |

With Sonnet 5.5 in place of Haiku 5.5, add about $0.023 to each row.

**What this means**
- The video is 88% of path 3 and 97% of path 4. Everything else is noise.
- A rejected proposal costs us the whole row if the video was made before the decision.
- **Break-even:** with accept rate *a*, price per accepted item *P* and cost per proposal *C*: *P* must exceed *C* / *a*. If the video is made only after Accept: *P* must exceed (text cost) / *a* + (video cost). The accept rate is unknown, so no margin can be stated.
- **The cheapest path, since the team said being cheap matters:** propose with text and one generated still ($0.02); render the video only on Accept, or in yolo mode only at score 80 and over; use the cheapest video model; keep links out of posts on X (a link costs $0.185 more per post than the video does on the cheap model).
- Failed and `nsfw` Higgsfield requests are not charged; a clip that completes but looks wrong is.

## R3.9a What "cheap" costs the demo

Making the video only after Accept takes the clip off the proposal card, which was the visual moment. Two ways to keep both: the stage card carries a finished clip made earlier (said aloud), or the card shows the still and the hook renders in the minute after Accept while the pitch moves to the wallet. This is question 1 in R3.6.

## R3.10 Rules, ethics and judges

### Is "steal videos in real time" or a "Jensen Huang" video a problem? Yes, both, as worded.

**The rule the team quoted** ("Follow the law, ethical AI practices, and the Code of Conduct. Never use data without consent.") could not be read at its source: it is not in notes/HACKATHON.md, the event page returned only its home tab, and the Discord rules channel is locked for us. It is treated as real because the team quotes it. Someone should read the exact text and any disqualification clause in a browser.

**What breaks what**

| Idea as said | What it breaks | Source |
|---|---|---|
| **"Steal videos in real time"**: downloading or re-posting other people's footage, music or text | The consent rule in its plain meaning. CREEM prohibited: "unauthorized products and content for which you do not hold the required licenses, intellectual property rights, or resale rights". CREEM prohibited: "Third-party content downloaders and rippers that violate platform Terms of Service, including ... YouTube, TikTok, Instagram". Copyright law. | llms-full.md:26677, :26682 (read today); copyright FROM-MEMORY |
| **A "Jensen Huang" video**: a generated face or voice of a real person without consent | CREEM prohibited: "Face-swap, deepfake, and face-manipulation tools of any kind", repeated as not allowed even with moderation on. Higgsfield's terms require "all necessary rights, releases, and consents from such individual" and ban impersonation. Likeness and publicity rights; implied endorsement of a startup by a famous CEO is misleading advertising. The EU AI Act's disclosure duty for deepfakes (Article 50) would add a label; a label does not replace consent. | llms-full.md:26678, :26794; https://higgsfield.ai/terms-of-use-agreement (fragments, read today); law FROM-MEMORY |
| **Selling reach** | CREEM prohibited: "Online traffic and engagement services, including ... followers, likes, views". We sell content, never views or followers. | llms-full.md:26674 |
| **Yolo posting** | Allowed only through official APIs or an approved aggregator, on the owner's own connected account. TikTok and YouTube ask for a label on realistic AI-generated media; X and LinkedIn have automation rules against spam and duplicate posting. | Platform label and automation rules FROM-MEMORY; the API access facts are in R3.3 |

Saying "steal" on stage in front of three CREEM judges costs points even if the code never does it. Drop the word from the pitch; "steal like an artist" survives only as "copy the timing and the format".

**Reading the web as a signal is fine.** That a topic is rising, with counts, dates and headlines, is fact, and using it is what a search engine does. It stops being fine when the output reproduces someone's sentences, clips, thumbnails or music; when the signal is about private individuals; when media files are fetched or a site's access controls are bypassed; or when one creator's distinctive format is cloned closely enough to pass as theirs.

**The compliant design (already what R3.5 describes)**
- **The trend is a signal only.** Nothing from a third party is downloaded, stored or re-posted.
- **All content is generated new**, from the customer's own site and uploads. Every video generation goes through CREEM's Moderation API and is paid from Customer Credits, with the debit linked to the moderation result: this is CREEM's own stated path for generative products (llms-full.md:26766, :26770).
- **No real faces or voices.** A public figure appears only by name in factual text with a linked source ("Nvidia's CEO said X at Y"). A request for a real person's likeness is refused, and the refusal is shown.
- **Sources on the card**, as title and link, with the score.
- **Human accept, or the owner's limits**, and the AI-generated label set on publish.

So the "Jensen Huang trend" example works like this: Keenable shows that a keynote is being discussed by several sources today; the product writes the customer's own take on the topic and a generated hook with no person in it, cites the source, and proposes it within minutes. The speed is kept; the face is not used.

**Two CREEM points a judge can raise**
- CREEM lists "Services of any kind, including ... marketing" and generative AI products as **restricted**: extra verification and "an established and proven track record" (llms-full.md:26705, :26709, :26712). This does not block a test-mode demo, but "would we approve this merchant?" is a fair question. The answer: it is software metered in credits with moderation in the loop, not a service. The word "agency" pulls the other way (R3.6, question 10).
- CREEM does not allow "using AI model brand names directly in your product name" (llms-full.md:26743).

### The judges

A sub-agent read all eleven notes in notes/judges/ and scored the compliant version. The scores are its guesses, not measurements; most "taste" in the notes is marked ASSERTED. Which judges sit in the team's room is unknown.

| Judge | Cares about | How it lands | Likely question | Guess /10 |
|---|---|---|---|---|
| Vyacheslav Koliyanov, CREEM CTO | Payment correctness, idempotency | Neutral to likes: charge-on-accept is a real correctness problem. Objects hard to anything deepfake or ripped | "What happens to the credit if it is accepted twice, or the publish fails after the debit?" | 6 |
| Samuel Pitko, CREEM engineer | A real loop live, honesty about stubs | Likes if one loop runs live | "Which part is stubbed? Did that post really go out?" | 6 |
| Martins Jurkans, CREEM operations; former social-media content producer | More than a checkout button; a stated price | Likes most of the three: credits plus moderation is CREEM's own path, and he knows the buyer | "Marketing services and Gen AI are restricted on CREEM. How do you pass review?" | 7 |
| George Trushevskij, builder, probable Keenable judge | Measured evidence, explicit approval before actions; found Keenable weak on "now" questions (23 of 39) | Likes the approval gate; objects that "real-time trends" leans on Keenable's weak side | "How do you know the confidence score means anything? Did you measure it?" | 6 |
| Natalie Chan, Project A | Reliability, more than a wrapper | Objects: a wrapper over a video API in a crowded category | "Ten tools do this. Why does yours work every time?" | 4 |
| Miha Pavlovič, Project A | Market, who pays, defensibility | Objects: big market, no moat | "What stops a funded competitor adding pay-on-accept next week?" | 4 |
| Inès Masson, Transition | Physical-world and climate AI | Off her thesis | "What outcome does the customer get, in numbers?" | 4 |
| Klaus Julin, Verda | Real agent architecture, guardrails | Neutral to likes: yolo mode inside limits is an agent with guardrails | "What stops it posting something damaging at 3 a.m.?" | 6 |
| Alexander Fedchin, Verda | Polished working UI | Neutral to likes | "Can I see it run on a site I pick?" | 6 |
| Kirill Makarov, Boat | Odd technical ideas, baselines | Objects: plain SaaS | "What is technically hard here?" | 3 |
| Louis Rosenthal, organiser side | A clear pitch and a demo that works | Likes: understood in seconds | "Can you show the video it made?" | 7 |

Read across: the sponsor judges sit at 6 to 7, the investors at 4. Competitive in a room; not an obvious top 2 of 8.

### The five criteria (20 points each)

| Criterion | Sub-agent's guess | Why |
|---|---|---|
| Technical execution | 11 | The widest surface of any candidate: watcher, scorer, text and video, credits and moderation, posting. More to finish in four hours than any earlier idea. |
| CREEM + Keenable integration | 15 | CREEM is used exactly as its generative-AI docs require; removing Keenable removes the trigger. But "what is trending now" is the side one judge measured as Keenable's weakest. |
| Business logic | 13 | The buyer and the price are understood at once. Weak points: a customer can reject and copy the idea, rejected videos cost us, the category is restricted on CREEM. |
| **Creativity** | **8** | See below. |
| Demo | 12 | A video is vivid, but it must be made earlier and said so. |
| **Total** | **59** | |

One correction to that guess: the sub-agent assumed from memory that no real posting is possible today. The docs read today say LinkedIn, X and YouTube can be posted to (R3.3), and Keenable's run-now call can make the trigger real. That would lift technical execution and demo by a few points if both work in rehearsal. My own reading is the low 60s, not higher.

**Creativity, honestly.** AI social-content tools are a crowded field: about 40 products were read today, and approve-before-publish and current-events-into-ads both already exist at a YC company (Memoir, Spring 2026). What is new here, in order of weight:
1. Pay only on accept, metered in CREEM credits. Found nowhere else today. It is a pricing idea more than a product idea.
2. A trigger from the open web, not from an ad library or a stored database.
3. Refusals shown to the customer.
4. A confidence score. Anyone can print a number unless it is measured.

**What would raise creativity most in four hours**
- **Make the refusals the hero.** A ledger on the main screen: "9 trends seen today. 2 proposed and paid for. 7 declined: one source only; a real person's face; a copied clip; off brand." No tool read today shows what it refused, it is cheap to build, and it answers the ethics rule on screen.
- **Measure the score, if Keenable enables Time Machine.** Run the detector as of past dates and show which trends it would have flagged and which it missed. This turns the weakest claim into evidence and uses the Keenable feature its probable judge rates highest. It needs early access (403 until enabled) and real runs; no numbers may be invented.

**Against "Who's Asking".** That idea remains the more original and the tighter loop: one query, one decision, one checkout, nothing stubbed. This one is easier to explain and more visual, sits in a crowded field, and has several times the surface. The team has decided; this is recorded so the weak points are known before the pitch.

## R3.11 Build sheet

HTTP level, so it fits any stack. Everything here is copied from the offline sponsor docs in `notes/sponsors/docs/` (file and line given) or from vendor pages read today. Nothing here was run.

### Do these four things first (they have waiting time in them)

1. **Create the Keenable Monitors now.** A search monitor only matches pages crawled after it exists, "minutes to hours later" (06-monitors-webhooks.md:2508). Monitors made at 12:45 can have real events by 15:00; monitors made at 15:00 will be empty on stage.
2. **Try one page monitor.** They "are being rolled out" and may return 400 `monitor_option_not_supported` (:2169). If refused, ask the Keenable desk to enable it; the run-now stage trigger depends on it.
3. **Create and claim the CREEM sandbox store**, then try the storefront switch, `creem affiliates list` and `creem splits create` in it. Ten minutes; it settles which extras exist today.
4. **Time one Higgsfield call per candidate model** and download the result. That one number settles question 2.

### Keys and settings

`KEENABLE_API_KEY`, `CREEM_API_KEY` (starts `creem_test_`), `CREEM_WEBHOOK_SECRET`, `HF_API_KEY_ID`, `HF_API_KEY_SECRET`, the LLM key, posting credentials (R3.3), `PUBLIC_BASE_URL` (Keenable and Higgsfield webhooks need public HTTPS; CREEM does not, see below). One Keenable webhook secret per monitor, stored at creation.

### Our own routes

| Route | Does |
|---|---|
| `POST /api/onboard {url}` | Fetch with prompt, Search for competitors, write the profile, create the CREEM customer's credit account |
| `POST /api/watches` | Create one Keenable Monitor; store `id` and `webhook.secret` |
| `POST /hooks/keenable/:watchId` | Verify, answer 204 at once, then score the signal in the background |
| `POST /api/proposals/:id/accept` | Moderate (video only), debit, unlock; reverse on failure |
| `POST /api/proposals/:id/reject {reason}` | Close the card; no CREEM call |
| `POST /api/proposals/:id/publish {channel}` | Post or return the share link |
| `POST /api/topup` | Create a CREEM checkout; return `checkout_url` |
| `POST /hooks/creem` | Verify, dedupe on event id, credit the wallet |
| `GET /api/wallet` | Balance and ledger |
| `POST /api/mode` | Human or yolo, with the limits |

**Proposal states:** `draft` → `accepted` → `published`; `draft` → `rejected`; `accepted` → `reversed` (publish or render failed). Only `draft` can be accepted; only `accepted` can be published.

### Keenable calls

Base `https://api.keenable.ai`, header `X-API-Key`. Keyless variants (`/v1/search/public`, `/v1/fetch/public`, header `X-Keenable-Title`) work for search and fetch only; Monitors need a key.

```bash
# 1. Read the customer's site into a profile (answer is in results[0].content)
POST /v1/fetch
{"urls":["<site>"],"content":{"prompt":"<profile prompt>"},"retrieval":{"max_age_hours":0}}

# 2. Find competitors / find the second source
POST /v1/search
{"query":"<...>","objective":"<what the search is for, 1-3 sentences>","max_results":10,
 "published_after":"7d","exclude_domains":["<first source host>"]}
# results[]: title, url, snippet, published_at (omitted when unknown)

# 3a. Watch a topic
POST /v1/monitors      (optional header Idempotency-Key)
{"name":"<...>","search":{"query":"<...>"},
 "schedule":{"type":"interval","value":"10m"},
 "webhook":{"url":"<PUBLIC_BASE_URL>/hooks/keenable/<watchId>",
            "events":["monitor.result.found","monitor.result.changed","monitor.disabled"]}}

# 3b. Watch one page
POST /v1/monitors
{"type":"page","page":{"url":"<...>","watch_for":"price changes and new or removed plans","sensitivity":"meaningful"},
 "schedule":{"type":"interval","value":"1h"},
 "webhook":{"url":"<PUBLIC_BASE_URL>/hooks/keenable/<watchId>"}}
# the response carries id and webhook.secret (whsec_...). The secret is shown ONLY here: store it at once.

# 4. Run a monitor now
POST /v1/monitors/{id}/trigger      # returns a queued run; 409 run_in_progress if one is going
```

- **Webhook body:** `id` (`evt_...`), `type`, `created_at`, `data.monitor_id`, then `data.result` (`url`, `title`, `summary`, `importance` 1 to 5, `published_at`, `matched_at`) for `monitor.result.found`, or `data.run` and `data.page` (`url`, `summary`, `change`) for `monitor.page.changed`.
- **Verify** (Standard Webhooks; any such library works): headers `webhook-id`, `webhook-timestamp`, `webhook-signature`. Key = base64-decode of the secret after `whsec_`. HMAC-SHA256 over `<webhook-id>.<webhook-timestamp>.<raw body>`, base64, compare with each `v1,<signature>` entry, and require the timestamp within 5 minutes. SDK helpers: `verify_webhook` (Python), `verifyWebhook` (TypeScript).
- **Answer any 2xx within 15 seconds**; do the slow work after. A 4xx is not retried; three days of failures disables the monitor.
- **Replay for the stage:** an old recording fails the 5-minute check, so sign the saved body fresh with the stored secret (the docs carry a script for it, 06-monitors-webhooks.md:1336-1372).
- **Limits:** 100 active monitors; 10 creates a minute; search and fetch 100,000 requests a month free, then $4 per 1,000; a 402 means stop, a 429 means wait `Retry-After`.
- **SELECT** is MCP only (`https://select.keenable.ai/mcp`, tool `select`, argument `query`); $0.10 a query; seconds to minutes. **Time Machine** returns 403 until enabled.

### CREEM calls

Base `https://test-api.creem.io`, header `x-api-key: creem_test_...`. The docs' examples use the live host: change it.

```bash
# 1. A test store with no account (send a named User-Agent; default agents get 403)
POST /v1/sandboxes
# -> apiKey, storeId, claimToken, claimUrl (https://creem.io/claim), expiresAt (7 days)

# 2. A credit pack that grants credits by itself on purchase
POST /v1/products
{"name":"<pack name>","price":<minor units>,"currency":"EUR","billing_type":"onetime",
 "features":[{"type":"customerCredits","description":"<...>",
   "customer_credits":{"amount":"<string>","unit_label":"credits","bucket_name":"credits"}}]}

# 3. Checkout
POST /v1/checkouts
{"product_id":"prod_...","request_id":"<workspace id>","success_url":"<...>","customer":{"email":"<...>"}}
# -> checkout_url. request_id comes back in the webhook as object.request_id.

# 4. Credits
POST /v1/customer-credits/accounts                {"customer_id":"cust_...","name":"credits","unit_label":"credits"}   # -> cca_...
POST /v1/customer-credits/accounts/{id}/debit     {"amount":"<string>","reference":"<proposal id>","idempotency_key":"<proposal id>"}   # -> cct_...
POST /v1/customer-credits/accounts/{id}/reverse   {"transaction_id":"cct_..."}        # response has reversal_of
GET  /v1/customer-credits/accounts/{id}/balance   # -> {"balance":"300", ...}

# 5. Moderation, before a video is generated
POST /v1/moderation/prompt     {"prompt":"<video prompt>","external_id":"<proposal id>"}    # -> id, decision: allow | flag | deny
```

- **Webhook:** header `creem-signature` = hex HMAC-SHA256 of the raw body with the webhook secret (SDK: `verifyWebhookSignature(rawBody, headers, {secret})`). On `checkout.completed` read `object.request_id`, `object.customer.id`, `object.order.id`, `object.product.id`. A product with a `customerCredits` feature also sends `credits.granted` with `account_id` and `balance_after_minor_units`. Retries: 30 s, 5 min, 30 min, 6 h; dedupe on the event `id`.
- **No tunnel needed for CREEM:** `creem listen --forward-to http://localhost:3000/hooks/creem` prints the secret and forwards events.
- **Idempotency:** the same `idempotency_key` with the same body returns the first result with header `X-Idempotent-Replay: true`; with a different body, 409. A debit on an empty wallet returns `insufficient_balance`; the balance never goes negative.
- **Test cards:** `4111 1111 1111 1111` succeeds; `4507 9900 0000 0028` is declined; `4507 9900 0000 0010` has insufficient funds.
- **Three traps:** (1) crediting twice, once through the product's `customerCredits` feature and once by hand in the webhook: pick one; (2) `amount` is a string; (3) an account named `generation` makes every debit require a `moderation_id`. If the CREEM desk says moderation is required, that is in fact the right account name for video; if not, name it `credits`.
- **Not read in the docs, so check before relying on them:** whether `bucket_name` must equal the account `name`; the body of `POST /v1/webhooks`; whether a licence key can be attached through the product API (the docs show the dashboard: Products, Delivery, Add, New license key); the HTTP status of `insufficient_balance`. An unclaimed sandbox sends buyers no receipts.
- **MCP** (`https://mcp.creem.io/mcp`, OAuth; choose Test mode on the consent screen, live is preselected) has product and checkout tools only. **CLI:** `creem products create --data @product.json`, `creem checkouts create --product ... --request-id ...`, `creem webhooks create --url ... --event checkout.completed`.

### The Accept sequence, exactly

1. Load the proposal; if its state is not `draft`, return what is stored (a double click changes nothing).
2. If it has a video: use the moderation `id` saved when the video was made. A `deny` never reaches a card.
3. Debit, with `idempotency_key` and `reference` both the proposal id. On `insufficient_balance`, return the top-up `checkout_url` and leave the proposal in `draft`.
4. Store the transaction id; set `accepted`; drop the DRAFT mark; unlock export.
5. On publish failure or a failed final render: reverse with that transaction id; set `reversed`; show the reversal in the ledger.
6. In yolo mode the same sequence runs without the click, after two extra checks: today's debits plus this one stay under the cap, and the channel is on the list.

### Checks to write first (deterministic, so tests come before code)

- Accept twice: one debit; the second response carries the replay header.
- Reject: no CREEM call; balance unchanged.
- A webhook with a wrong signature is answered 400 and changes nothing (both hooks).
- A signal with one source, with no date, or with a past deadline is refused with that reason.
- Yolo: a proposal that would pass the cap is held, not posted.
- A forced publish failure ends in `reversed` with `reversal_of` set.
- The score: a fixture of sources and dates gives the expected number.

Model output (the post, the profile) is tested around its shape with one recorded fixture each, not on its wording.

## R3.12 Not done in round 3

- Nothing was built, run or timed. No account was created, no key made, no post sent, no video generated, no CREEM or Keenable keyed call made.
- The event's rule text and Code of Conduct were not read at source (page not readable by fetch; Discord channel locked).
- Platform rules on AI labels and automation, and the legal points on likeness and copyright, are from memory.
- Vendor pages were read through a summarising fetch tool; prices are as it relayed them. Typefully, Lately, Arcads pricing and the YC directory lists could not be read.
- Post for Me's API reference did not render; its call shape is reassembled from its homepage sample.
- Not read in the CREEM docs: `openapi.json`, the licence-key feature through the product API, the `bucket_name` mapping, the `insufficient_balance` status. Not confirmed in the Keenable docs: a `monitor.page.changed` sample body, and whether a triggered page run reads the page live.
- The confidence thresholds, the token counts and the call counts are design assumptions, not measurements. The judge scores are a sub-agent's guesses.
- The clash with round 2 is noted, not hidden: round 2 concluded that AI video does not need fresh web data and ranked a sourced table as the product type; the team chose posts and video. The newest instruction wins.
