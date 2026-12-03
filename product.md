# Product

> Status: draft for the team to finalise, 2026-12-03. The name is OPEN; "the product" stands in.
> Longer material: research in [notes/research/](notes/research/), the earlier build-level description in [notes/research/product-build-detail.md](notes/research/product-build-detail.md).

## One line

The first to spot it, the fastest to post it: an AI marketing agency that watches your market in real time, makes the post or the video the moment a trend appears, and charges only for a yes.

## The problem

In marketing, time is the issue. A trend is worth something for hours. A startup has nobody watching its market and no agency budget; an agency needs a brief and a week. By the time the post exists, the moment is over and a competitor took it.

## What it does

1. **Knows your company.** Paste your website. It builds the company layer: product, audience, tone, people, competitors.
2. **Watches the market in real time.** Competitors, topics and communities on the live web, around the clock.
3. **Spots the trend and scores it.** A confidence score from 0 to 100. Weak signals are declined, and you see why.
4. **Makes it at once.** A LinkedIn post, a post for X, a short video or Instagram Reel, in your company's voice, with the sources attached.
5. **You say yes, or it does.** Accept or reject each piece, or switch on Autopilot inside a budget you set. Only a yes costs credits.

## Why us

- **First to spot.** It reads the web as it is this hour, not a stored library of last month's viral posts.
- **Fastest to execute.** From trend to finished post in minutes, not a week.
- **You pay for a yes.** Every other tool we read today bills by the month or by what it generates. Here rejected pieces cost nothing.

## The pitch in three sentences

Trends last hours and agencies take weeks: time is the issue. We watch your market on the live web, and the moment something moves, the post and the video are already made and waiting for your yes. We are the first to spot and the fastest to execute, and you pay only for what you accept.

## What it looks like: four screens

The product must be easy, minimal, and understood in seconds. Four screens, nothing else.

### 1. Start

- **The one thing to understand:** paste your website and we know your company.
- One field, "Your website". One button, "Start watching".
- Then a company card: what you sell, who it is for, tone, team, three to five competitors. Everything editable. One button, "Looks right".

### 2. Live

- **The one thing to understand:** the agency is working for you right now.
- Left: one lane per agent (Watcher, Verifier, Writer, Video, Publisher). Each shows one line of what it is doing now, the source it is reading as a link, and a short note of what it thinks.
- Right: the trends under watch, each with a score that moves.
- **The trigger:** when a trend passes the threshold its row lights up, the lanes switch to making the content, and a card slides in: "Ready for you".
- Weak signals stay visible: "Not confident enough: not proposed".

### 3. Proposal

- **The one thing to understand:** here is your post, why now, and what a yes costs.
- Left: why now. The trend, its score, the dated sources as links.
- Middle: the post or the video, with a tab per channel, marked DRAFT.
- Right: the price in credits. Two large buttons, Accept and Reject. A small Edit.
- After Accept: DRAFT disappears; Download and Publish appear. Reject asks for a one-click reason and costs nothing.

### 4. Plan and mode

- **The one thing to understand:** what you pay, and who presses yes.
- Your plan and the credits left. The list of accepted pieces; rejected ones shown at zero. "Top up".
- One switch: "I approve each one" or "Autopilot". Autopilot shows a daily budget and the channels it may post to.

**Deliberately left off:** settings pages, analytics, a calendar, team management, anything that needs explaining.

**Look:** minimal, a lot of space, one accent colour. Design sources: [notes/inspo/DESIGN.md](notes/inspo/DESIGN.md) and the team's earlier hackathon design files in notes/inspo/.

## The confidence score

Our own code, built from what Keenable returns and what we store: independent sources (up to 40), how recent (up to 30), movement between our own readings (up to 20), fit to the company (up to 10). Under 50: declined, with the reason shown. 50 to 79: proposed. 80 and over: "act now", and postable in Autopilot. The two thresholds are starting values, not calibrated.

## How we charge

- A subscription plan that grants credits each month, plus top-ups. Plan sizes and prices: OPEN.
- Watching and proposing are free. A yes spends credits. A no spends nothing.
- In Autopilot, the yes is the standing rule the owner wrote, and the daily budget is the most a day can cost.

## How the two sponsor tools carry it

- **Keenable** is how the product sees: it reads the customer's site, finds competitors, watches pages and topics, and finds the second source behind every trend. Remove it and nothing is spotted.
- **CREEM** is how the product earns: the subscription, the credits, the charge on a yes, the refund when a post fails, the checkout for top-ups. Remove it and nothing can be accepted.
- Video is generated with Higgsfield.

## Content rules

- A trend is a signal. We copy its timing and its format, never its material.
- Everything is made new. No one else's footage, music or text is downloaded or reused. No real person's face, voice or name without their own consent and upload.
- Every claim on a card links its source.

Reason: the event rule ("Never use data without consent") and CREEM's prohibited list.

## The 90-second demo

| Time | On screen |
|---|---|
| 0:00 | "Trends last hours, agencies take weeks." |
| 0:08 | Paste a startup's website. The company card fills itself. |
| 0:22 | Live: the agents work, scores move. A trend passes the threshold (a replay of a real event from today, labelled REPLAY). |
| 0:35 | The proposal: sources, post, video, marked DRAFT, with its price. |
| 0:55 | A weak one is rejected: the balance does not move. Then Accept: credits go down, DRAFT disappears, Publish. |
| 1:15 | Plan and mode: the ledger line, a top-up through CREEM (labelled TEST), the Autopilot switch with its budget. |
| 1:27 | "First to spot. Fastest to execute. You pay for a yes." |

Anything replayed, made earlier or paid in test mode is labelled on screen.

## Honest limits

- Keenable reads the public web. It does not see hashtag counts inside Instagram or TikTok; we use public trend pages, communities and news. Say "what is trending", not "we read Instagram".
- A video takes about a minute or more to generate, so the clip on stage is made earlier and labelled.
- Real posting today: one or two channels; the rest are "copy and open".
- All payments today are test mode.

## Open questions

1. **Name.**
2. **Plan sizes and prices**, and the price of a yes for a post and for a video.
3. **Which channels post for real today** (recommendation: LinkedIn and X from the team's own accounts).
4. **Does the demo show Autopilot posting by itself**, or only a human Accept (recommendation: human Accept, then flip the switch and show the budget).
5. **Whose startup is in the demo** (recommendation: a judge names one for the Start screen; a prepared one for the rest).
