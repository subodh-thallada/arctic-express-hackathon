# Agent-security idea: swarm stress test (2026-12-03)

Five agents each reviewed the idea from one angle: the CREEM judges, the investor judges, Keenable and agents (George and Klaus), feasibility, and a red team. A sixth agent wrote the synthesis below.
Every score is the agents' inference, not a measurement. Reference startups are in security-idea-yc.md.
I spot-checked one cited claim (Keenable 23/39 vs Exa 39/39 on questions about now, in judges/george-trushevskij.md) and it matches. The other claims cited from notes were not checked.

## Synthesis: "trace and fix attacks" idea (5 lenses)

## 1) Verdict
**As pitched: weak to workable, about 45-56/100.** That is probably not enough to finish top 2 of about 8 in the room. **Sharpened: about 68-78/100**, which is competitive if the single loop runs every time. Both ranges are inferences built from the lens estimates; nobody has measured anything.

Why the pitched version scores low:
- CREEM is attached at the end as a checkout ("we sell it"). Rubric gate 3 in notes/HACKATHON.md says a bolted-on sponsor loses the integration 20 points.
- "Fixes it in real time" is an overclaim.
- No buyer or price is named.

## 2) Where all five lenses agree
- **CREEM is bolted on.** It has to meter the core action. The fix is Customer Credits: one debit per incident, idempotent on incident_id, and a zero balance blocks the run. creem.md marks credits as documented and the meter API as unverified.
- **Keenable belongs in the core.** Tracing CVEs, advisories and fix versions is search. The strongest form has three parts:
  - a Monitor webhook as the trigger;
  - a SELECT table with a cited source in every cell;
  - Fetch for patch notes.
- **Drop "autonomous real-time fix of production."** Replace it with: the agent writes the patch in a sandbox, tests or an exploit replay go red then green, the agent opens a PR, and a human approves. Klaus (lethal trifecta, sandboxing), George (approval gate) and Natalie (reliability) all point this way.
- **Detection is the gap.** Nothing in the sponsor stack detects attacks. Either the trigger is a new advisory (Monitor), or detection is a stated stub such as one log rule on our own demo app.
- **The buyer is a small SaaS team (about 2-20 people) or a solo builder with no security staff.** This fits CREEM's merchant-of-record customers (inference). Enterprise buyers do not fit.
- **"Why not Dependabot, Snyk or Copilot Autofix?" will be asked first.** The answer has to be visible in the demo:
  - a cited trace that goes beyond the GitHub Advisory DB;
  - a fix proven by replaying the exploit or running tests;
  - billing per resolved incident.
- **The "swarm" should not show.** Keep it to one loop, or at most 4 visible roles: watcher, researcher (read-only), fixer (sandboxed), verifier. Each extra agent is another live failure point. It must not become the billing unit.
- **Only a scripted, reproducible demo is safe.** Say on stage what is staged.
- **No invented numbers.** We have no market size and no price, and AGENTS.md forbids making them up.

Where the lenses differ: the trigger.
- The **feasibility** lens prefers an attack seen at runtime on our own app (exploit replay, then a detection rule).
- The **red-team, keenable-agents and investors** lenses prefer an advisory Monitor and no attack claim.
- **This is decision D1 below.**

## 3) Sharpened idea
**One sentence:**
"An on-call security agent for small SaaS teams with no security person. When an advisory or attack hits your stack, Keenable traces the CVE, advisory and fixed version with cited sources, and the agent opens a tested patch PR you approve. You pay €X per resolved incident from prepaid CREEM credits, optionally with a monthly plan that includes N credits."

X and N are open (D3). The CREEM fee is 3.9% + $0.40 (VERIFIED, creem.md), so sell credit bundles, not micro-checkouts.

What each sponsor does, and why the product breaks without it:
- **Keenable:**
  - a Monitor on each lockfile dependency is the trigger (a stretch goal if the trigger is runtime);
  - SELECT/Search+Fetch builds the cited evidence table.
  - Without it there is no evidence and no trigger.
- **CREEM:**
  - a test checkout feeds a signed `checkout.completed` webhook, verified on the raw body and idempotent, which credits the wallet;
  - a balance above zero is required to arm the agent;
  - each incident makes one `/debit` keyed on incident_id;
  - the debit is reversed if the fix fails.
  - Without it the agent will not run.

**60-second demo script** (assuming the advisory trigger; the runtime variant is noted after it):
- **0-10 s:** "A CVE drops at 3 a.m. A 3-person SaaS team has nobody to read it." Balance is €0. Top up via CREEM test checkout; the webhook lands and the screen shows 10 credits and "repo watched".
- **10-20 s:** The trigger fires on a real past CVE in a pinned dependency of the demo repo. We say "replayed for the demo".
- **20-35 s:** The Keenable table fills in: CVE, affected range, fixed version, exploited yes/no, a source link in every cell.
- **35-50 s:** The sandboxed agent bumps or patches. The exploit replay or test goes red, then green. A PR opens with the citations in its body. A human clicks approve.
- **50-60 s:** 1 credit is debited and the receipt shows. Fire the same alert again: no second charge. Then state the price and what is stubbed.

Runtime variant: replace 10-20 s with "scripted attack succeeds against our own demo app, detection rule fires", and add "re-attack: blocked" at the end.

## 4) Top 5 risks and mitigations
1. **The demo breaks live, and that puts 40 of 100 points (technical + demo) at risk.**
   - Limit the fix to a version bump or a small known change, gated by a deterministic replay or test.
   - Allow up to N retries.
   - Record a fallback clip.
   - Gate at 15:00: the loop runs 5 times in a row.
2. **CREEM looks decorative.**
   - Debit per incident and block the run at a zero balance.
   - Make the webhook idempotent and verify its signature.
   - Reverse the debit when the fix fails.
   - All of this has to be visible on screen (Vyacheslav, Samuel, Martins).
3. **Keenable's weak spots.**
   - George's own benchmark has Keenable losing on freshness (23 of 39 vs Exa's 39 of 39; george-trushevskij.md). Use a real past CVE, and lean on citations and Time Machine rather than "zero-day in real time".
   - Index coverage of CVE/GHSA pages has not been checked. Test it at 09:45, before choosing the CVE.
4. **Prompt injection (Klaus).**
   - Web text goes only to a read-only extractor that outputs structured fields.
   - The fixer never sees raw web text and can reach only the package registry.
   - The fixer never pushes to production.
   - Never fetch or run exploit code from the web; only cite it.
   - Say all of this out loud.
5. **Positioning against Dependabot or Snyk, plus an overclaim.**
   - Give a one-line differentiator: cited multi-source trace, fix proven by replay, billing per incident.
   - Do not claim detection.
   - State what is stubbed.

## 5) Build plan (A = app/exploit/deploy, B = agent+Keenable, C = CREEM+UI)
- **09:30-10:15, everyone:**
  - pick the trigger (D1) and the CVE (D2);
  - B checks that Keenable returns the advisory;
  - lock the stack;
  - create a fresh repo (no commits before the event).
- **10:15-12:00:**
  - A: vulnerable demo app, replay script, detection rule (if D1 is runtime).
  - B: Keenable trace module that outputs JSON with citations.
  - C: CREEM test product, credits, checkout, public tunnel, signed idempotent webhook (attend the 10:30 workshop).
  - B attends the 11:30 Keenable workshop and asks about Monitors and Time Machine access.
- **12:00 gate:** the exploit or test reproduces, the Keenable trace works, the CREEM webhook works.
- **12:00-15:00:**
  - B: patch agent with the replay as its oracle.
  - A: redeploy and re-attack, PR plumbing.
  - C: dashboard (timeline, citations, balance) and the debit gate, including the reverse on failure.
- **15:00 gate:** the full loop runs 5 times in a row.
- **15:00-16:30:** stretch work (Monitor webhook, Time Machine exposure window), fallback clip, README with credits.
- **16:30:** freeze. **16:30-17:15:** record the video. **17:15-17:45:** submit. **Then:** rehearse the 1:30 pitch 3 times.
- **Cut, in this order:**
  1. the visible swarm;
  2. Time Machine;
  3. the Monitor (keep Search+Fetch);
  4. the real PR (keep a local branch or diff);
  5. at 14:30, limit the agent to a version bump.
- **Never cut:**
  - red-then-green proof;
  - the cited Keenable trace;
  - the CREEM webhook and debit.

## 6) Decisions the team must make (not made here)
- **D1 Trigger:** an advisory Monitor (safer, honest, no detection claim) or a runtime attack on our own app (more dramatic, with a stubbed detector).
- **D2** Which real CVE, dependency and stack. Pick it only after the Keenable coverage check.
- **D3** The price per incident (€X), and whether to add a monthly plan with N credits. No market price is in the notes.
- **D4** The buyer: small SaaS teams, solo builders, or OSS maintainers.
- **D5** Whether the "swarm" appears in the product or stays backstage.
- **D6** Whether to make any regulatory "why now" claim (for example the EU CRA). It would have to be verified and logged as ASSERTED in docs/PLATFORM_CONSTRAINTS.md first.
- **D7** Does this replace the current idea candidate (Q-001)?

Unknown until the 11:30 workshop: whether Time Machine access is granted.

