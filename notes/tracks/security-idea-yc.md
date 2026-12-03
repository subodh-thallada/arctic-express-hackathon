# Reference startups for the agent-security idea (2026-12-03)

Idea: an attack happens → Keenable traces the sources (CVE, advisory, exploit write-up) → an agent patches in real time → sold via CREEM.
Source: WebSearch on 2026-12-03 (Chrome was not connected). Each line is the company's own claim or a third-party summary. ASSERTED unless a YC page is linked.

| Company | Batch | What it does (as claimed) | Gap relative to us |
|---|---|---|---|
| MindFort | P2025 | Autonomous agents that find, exploit **and patch** web-app vulnerabilities | Nearest match. Pre-emptive, not responding to a live attack |
| 0.security ([YC](https://www.ycombinator.com/companies/0security)) | F26 | "Sovereign AI security agents", open-source and self-hosted. Fixes come as PRs. Claims 30+ Linux 0-days and 500+ CVEs | Fixes go through a PR with a human in the loop. Its sovereignty angle suits Miha |
| Hex Security | W26 | Continuous AI pentesting; the report includes remediation guidance | Finds only, does not fix |
| Gecko Security | F24 | AI attack simulation that verifies findings by exploiting them | Finds and verifies |
| Palisade | S26 | AI that detects and fixes OS vulnerabilities across device fleets | OS and fleet level, not apps |
| Corgea | YC (2024 seed) | AI pentests at $4k / $8k each, plus a scanner that drafts fixes | Sets the price anchor |
| XBOW | not YC | Web-app pentesting with "Attack Credits". A 12-month package is $50k on AWS Marketplace | Sets the credit-billing anchor |

## What this means for the pitch
- "Agents find vulnerabilities" is crowded: XBOW, Hex, Gecko, Corgea and MindFort all do it. **Do not pitch finding.**
- The open space (ASSERTED, from the gaps above): **responding to a live attack in real time**. That is the loop detect → trace the source → patch → verify the same attack now fails, done in minutes, not a PR that waits for review.
- Keenable's role is concrete: when a live attack happens, the agent needs fresh advisories and exploit write-ups the model has never seen. That is fresh web research, which Keenable sells.
- CREEM billing has a precedent: XBOW already sells "attack credits". Selling "incident credits" through CREEM, debited per resolved incident, fits the market. Corgea's $4k–8k per pentest is the price anchor.
- Expect the question "how is this different from MindFort / 0.security?" Our answer: they work before an attack, we respond during one, and we verify the fix by replaying the attack.
