# Leading idea candidate (2026-12-03, not yet decided by the team; Q-001 stays open)

**One line:** Find the people already asking for your product, anywhere on the web, and get paid.

**Problem:** Everyone who sells software has built something nobody is buying yet. (Natalie Chan: "Stop building. Start selling.")

**Flow**
1. Paste your product's URL.
2. Keenable searches the open web (forums, GitHub issues, review sites, "alternatives to X" pages) for people asking for it. SELECT returns one sourced table; Monitors keep watching.
3. The agent drafts a reply per person. A human approves and sends it.
4. Each lead gets their own CREEM checkout link, carrying metadata (which post, which lead) and an optional discount.
5. CREEM's webhook returns that metadata on payment (docs/creem/checkout.md: "Metadata is included in webhook events"), so the dashboard shows "this post → €49".

**Why both tools are central:** without Keenable there are no leads; without CREEM there is no per-lead link and no proof of which lead paid.

**No-brainer test:** 1) everybody's problem: partly (everyone who sells). 2) simple solution, clean demo: yes. 3) fits the judges: yes (CREEM's own customers, Natalie's advice).

**Known weak points**
- Creativity: similar Reddit lead tools exist (Replyt, ReplyRadar, Leaddit; vendor listings, untested). Our claim: whole web, per-lead checkout, payment reported back.
- Demo runs in CREEM test mode and says so. Sales earn no points at the Ground Hack; never present a test payment as a real sale.
- Agent drafts, human sends (forum rules).

**Test at 09:30 before committing:** does Keenable return recent posts from several sites, including Reddit, for one real product?

**Backup:** "Fix what you own": snap a photo of a broken device, get the fix with sources; passes all three no-brainer points; existing tools not yet checked.

## Detail added later on 2026-12-03 (discussion, still not decided)

**What Keenable searches for** (the agent writes the queries after reading the product page):
1. People asking for a tool ("is there a tool that…").
2. People unhappy with a competitor ("alternative to X", low-star reviews). Likely the strongest group: they already pay for such a tool.
3. People describing the pain without naming a tool.
4. Feature requests on competitors' repos.
5. Comparison and "best of" pages and their comments.

**Per row:** who, where (link), when, what they need, how ready to buy.

**How the lead is reached** (agent prepares, human sends; no automatic posting):
- Reply in the thread: always possible; build first.
- Email: only an address the person published themselves; build second if time. EU privacy law: cold email to private persons is shaky (not legal advice).
- LinkedIn: skip; behind a login, username matching is guesswork. Show a profile link only if the person links it themselves.

**Optional demo extra:** the personal link opens a small page made for that person ("You asked about X…") with the CREEM checkout below.

## Positioning (Philipp, 2026-12-03): for everyone who builds, not only startups

- Pitch opener: "Building got easy. Selling didn't."
- Typical GTM software assumes a sales team, a CRM and a payment setup. Ours needs only a URL: CREEM supplies the checkout (legal seller, tax), Keenable supplies the people asking.
- Relatable in the room: every team ships a project that evening and has no customers. Demo on another team's project or a judge's product.
- Business answer to "who pays?": a cut of each sale we bring, so we earn only when the builder earns.
- Say "ready to sell in test mode in a minute"; going live needs a human to verify the account.

## Sharper version (Philipp, 2026-12-03): test whether an idea is worth building

- Who: solo builders and small unfunded teams, not startups with a sales team.
- Question answered: "Is anyone going to pay for this?"
- Evidence level 1 (Keenable): are people asking? Posts with sources; zero is also an answer.
- Evidence level 2 (CREEM): will they pay? A personal checkout link per person; a payment or refundable pre-order is the proof.
- Works before the product is finished: paste a landing page or a description.
- Open for the team: demo on a finished project (a sale) or an unbuilt idea (a refundable pre-order).
