# What wins one-day, sponsor-tool hackathons (2025–2026)

Owner topic: evidence about what placed at recent agent-era hackathons with required sponsor tools, and the
room-pitch checklist we take from it. Event facts live in notes/HACKATHON.md; judges live in notes/judges/.
Researched 2026-12-02 with WebSearch, WebFetch and gh. VERIFIED means the page was fetched or the gh API was read that day.
ASSERTED means it came from a search snippet or aggregator only, usually because the page returned 403.
Caveat: almost no winner page says *why* a project won. Where a reason is given below, it is the organiser's own wording. Inferences are labelled.

## 1. Documented winners

| # | Event (date, format) | Winner | What it was | Why (source wording or [inference]) | Status |
|---|---|---|---|---|---|
| 1 | Claude Opus 4.8 Build Day, SF, 13 Jun 2026, 12 h, ~310 builders | 1st **Tekton** | 3D reconstruction of historic buildings (Tang Dynasty, Notre-Dame spire). Each component is linked to its documented source, and verifier sub-agents ran until 20 tests passed | No reason given. [inference: visible proof of correctness, sources linked, physical-world output] | VERIFIED https://claude.com/blog/meet-the-winners-of-our-claude-opus-4-8-build-day-hackathon |
| 2 | same | 2nd **Sim Francisco** | 10k synthetic SF residents from Census data. Backtested at 81.3% vs 83.8% actual on the 2024 vote, and inference cost cut 10–100× | [inference: a backtest number vs ground truth on stage] | VERIFIED same URL |
| 3 | same | 3rd **Custom Universe** | Phone photo to an editable 3D object, used as synthetic training data for robotics labs | [inference: named buyer (robotics labs), physical AI] | VERIFIED same URL |
| 4 | Built with Opus 4.6 (virtual Claude Code hackathon) | 1st **CrossBeam** | Fixes permit resubmissions. Sub-agents parse blueprints and correction letters into a plan in about 20 min. A city (Buena Park) is "considering adopting it" | No criteria published | VERIFIED https://claude.com/blog/meet-the-winners-of-our-built-with-opus-4-6-claude-code-hackathon |
| 5 | same | 2nd **Elisa**; "Keep Thinking" **TARA** | Elisa: block IDE for kids (30 h, 1,500+ tests). TARA: dashcam footage to a road investment appraisal PDF (Uganda), months of work cut to about 5 h | Domain experts with a concrete bottleneck | VERIFIED same URL |
| 6 | You.com Agentic Hackathon 2025 (winners 4 Nov 2025) | 1st **MINA** | Startup research assistant built in a 4-hour window with v0 + You.com Search API. Three modes, every summary with verified sources | "real pain point… simple interface, filters for credible data, room to grow" | VERIFIED https://about.you.com/resources/the-winners-of-the-you-com-agentic-hackathon-2025 |
| 7 | same | 2nd **DeepRadar** | Scans news and press releases, dedupes them and writes a daily shareable industry report | "noise-free insights, strong autonomous AI execution, immediate value" | VERIFIED same URL |
| 8 | Algorand Agentic Commerce x402 Hackathon, Berlin, 6–7 Jun 2026, 36 h | New-project 1st **Juicebag Mail**; 2nd **Volt402** | Agent sends and receives physical mail, paid per letter. EV agent buys a neighbour's solar power in real time | Recap: winners focused on trust between agents, and the best UX was "payment without a visible checkout step" | VERIFIED https://algorand.co/blog/agentic-commerce-x402-hackathon-berlin-recap |
| 9 | same | Infra 1st **AlgoEUPay**; existing 1st **Erster** | Euro checkout from QR scan to IBAN settlement. Pay-per-evaluation trust check for finance agents | as above | VERIFIED same URL |
| 10 | Agno Global Agent Hackathon 2025 (Agno required; BrowserUse partner track) | Grand **Likeminds**; BrowserUse grand **Beifong** | Agentic multi-social semantic network. Trusted sources turned into curated podcast episodes | "agents collaborating across dynamic systems". Beifong took two sponsor prizes by using both tools centrally | VERIFIED https://www.agno.com/articles/global-agent-hackathon-winners |
| 11 | Microsoft AI Agents Hackathon 2025 | Best overall **RiskWise**; Azure-service prize **TARIFFED!** | Supply-chain risk flags (port delays, trade). Tariff Q&A over a SQL database plus Bing grounding | Criteria: innovation, impact, usability, solution quality, category alignment | VERIFIED https://microsoft.github.io/AI_Agents_Hackathon/winners/ |
| 12 | YC × Medplum hackathon, YC SF, 1 Aug 2026, 160+ hackers (Deepgram/Moss/Stedi sponsors) | 1st **Lamina**; 2nd **CareLoop** | "LinkedIn for healthcare AI agents". Pre-visit voice agent for chronic care | Not stated | VERIFIED https://www.medplum.com/blog/yc-medplum-hackathon-2026-recap |
| 13 | Coinbase CDP "Agents in Action", Jul 2025 (x402 track) | **Uniicon**, AI402 | x402 pay-per-request flows | Snippet: these teams "nailed real-world revenue flows" | ASSERTED (page 403) https://www.coinbase.com/developer-platform/discover/launches/agents-in-action-winners |
| 14 | Coinbase Code NYC, Sep 2025 | Grand **Toolkit.dev** | "agentic chatbot that makes money and pays it forward" | none | ASSERTED (page 403) https://www.coinbase.com/it/developer-platform/discover/launches/code-nyc-recap |
| 15 | ElevenLabs × a16z worldwide hackathon, Feb 2025 | Online 1st: voice tour-guide agent; Warsaw: airspace-safety voice agent | from an aggregator | "polish", "high-stakes domain" | ASSERTED https://jamlist.io/winners |

Not found: a winners list for the YC Agents Hackathon (Dedalus, Aug 2025, https://luma.com/pz27h0xy) or for the Mistral Worldwide
Hackathon (https://worldwide-hackathon.mistral.ai), the latter run by Iterate, our organiser. AI Tinkerers results pages returned 403.

## 2. Patterns (each tied to the rows above)

1. **A concrete buyer and a painful clock.** Permits in 20 min (4), roads in 5 h instead of months (5), R&D credits in under 2 min.
   The winners name who pays and which hours they save. This maps to our *business logic* 20.
2. **The sponsor tool does the core verb, not a side feature.** MINA and DeepRadar *are* search-to-cited-insight. Juicebag and Volt402 *are*
   a paid call. Beifong won two partner prizes because each tool ran a step the product cannot work without (10).
   For us: Keenable finds or prices and CREEM charges or settles, inside one loop the judges watch.
3. **Proof on stage.** A backtest vs the real number (2), tests passing (1), every claim with a source link (1, 6). Agents are
   untrusted by default, so the winning demo shows verification. Keenable results with citations fit this naturally.
4. **Payment with no visible checkout wins agentic commerce** (8, VERIFIED recap wording). An agent pays or gets paid per unit
   (letter, kWh, evaluation, request). This is CREEM's own third example idea (notes/HACKATHON.md).
5. **The physical world scores with these judges.** Mail, solar, roads, buildings, robotics training data (1, 3, 5, 8), which matches
   the Project A / Transition taste noted in notes/judges/natalie-chan.md. [inference]
6. **Narrow scope, finished loop.** MINA was 4 hours, one screen, three modes. The 12-hour winners show one end-to-end path, not a platform.
   Tekton openly did not finish the whole cathedral and still won 1st (1): a done slice beats an undone whole.
7. **Build process as a flex.** Tekton (a PRD plus 50 tickets in parallel) and Elisa (1,500+ tests) cite their process. Use this for
   *technical execution* in Q&A, not in the 90-second pitch.

90-second shape these imply [inference, no source gives a template]: 10 s pain with a number, then 50 s of live loop (input,
Keenable evidence shown, decision, CREEM charge or payout visible in the sandbox dashboard), then 20 s on who pays, the price
and why both tools are load-bearing, then 10 s on the next customer.

## 3. Agent-era products: agents that pay, get paid, research the web

GitHub, 1000+ stars, read with `gh api` on 2026-12-02 (VERIFIED):

| Repo | Stars | One line |
|---|---|---|
| https://github.com/firecrawl/firecrawl | 215,012 | Web to agent-ready data. The standard "agent reads the web" layer |
| https://github.com/browser-use/browser-use | 122,557 | Open-source browser agent infrastructure |
| https://github.com/crewAIInc/crewAI | 61,440 | Multi-agent orchestration framework |
| https://github.com/stanford-oval/storm | 32,001 | Researches a topic and writes a cited, full-length report |
| https://github.com/assafelovic/gpt-researcher | 31,034 | Autonomous deep-research agent |
| https://github.com/openai/openai-agents-python | 30,986 | OpenAI multi-agent framework |
| https://github.com/Skyvern-AI/skyvern | 23,589 | Browser workflow automation |
| https://github.com/dzhng/deep-research | 19,958 | Minimal iterative deep-research agent |
| https://github.com/langchain-ai/open_deep_research | 12,683 | LangChain deep-research reference |
| https://github.com/x402-foundation/x402 | 6,846 | HTTP-402 payments protocol for agents (coinbase/x402 is now a 187-star stub) |
| https://github.com/nickscamara/open-deep-research | 6,304 | Deep research on Firecrawl |
| https://github.com/exa-labs/exa-mcp-server | 5,290 | Exa web search MCP |
| https://github.com/google-agentic-commerce/AP2 | 3,290 | Google Agent Payments Protocol |
| https://github.com/tavily-ai/tavily-mcp | 2,509 | Tavily search/extract MCP |
| https://github.com/stripe/ai | 2,108 | Stripe agent toolkit (MCP, SDKs) |
| https://github.com/coinbase/agentkit | 1,365 | "Every AI agent deserves a wallet" |

YC companies on agent payments (company pages surfaced by search. Batch and traction not checked, so ASSERTED):
- Locus: payment infrastructure for AI agents. https://www.ycombinator.com/launches/Oj6-locus-payment-infrastructure-for-ai-agents
- Agentcard: debit cards for AI agents. https://www.ycombinator.com/launches/Qx6-agentcard-debit-cards-for-ai-agents
- Orthogonal (W26): agents discover and pay for APIs via MCP/SDK. https://ycombinator.com/companies/orthogonal
- Sponge: agents get bank, card and crypto. Businesses accept agent payments. https://www.ycombinator.com/companies/sponge
- Allowance: scoped card credentials for agent purchases. https://ycombinator.com/companies/allowance
- Flowglad: open-source payments "built so AI can set up payments". https://www.ycombinator.com/companies/flowglad
- Maven: voice agents collect payment mid-call. https://ycombinator.com/companies/maven
Use these in Q&A as "the market is forming" evidence. Traction scores nothing at the Ground Hack (notes/HACKATHON.md).

## 4. Checklist: top 2 of a room of 8 (1:30 pitch+demo, 1:30 Q&A)

Rubric is 5×20: tech · both tools central · business logic · creativity · demo runs.

- [ ] One sentence a judge can repeat: "[agent] that [does X] for [buyer], paid [per unit] via CREEM, using Keenable to [find/verify]."
- [ ] First 10 s: a number for the pain (hours, €, error rate). No team intro.
- [ ] Live loop visible end to end: Keenable query result on screen **and** a CREEM object (checkout, credit debit or webhook) appearing in the sandbox. If either can be removed and the demo still works, rubric line 2 is lost.
- [ ] Show verification: citations or links from Keenable, a check that passes, or a before/after number.
- [ ] Price on screen: tier and unit (per request, per report, per seat) with one line on margin. CREEM engineers will ask how it is wired, investors will ask who pays.
- [ ] Physical-world or industry anchor (logistics, energy, defence supply, field ops) for the Project A / Transition judges [inference from their thesis notes].
- [ ] Demo works offline-safe: pre-warmed cache or a recorded fallback clip, while the live path stays primary ("does it run" = 20).
- [ ] One scoped slice, finished. Say what is not built yet before they ask (Tekton precedent).
- [ ] Rehearse to 1:25 with a timer, three times. Assign one driver and one speaker.
- [ ] Q&A bank: why not just Stripe, why agents, what is defensible, how CREEM webhooks are handled, what Keenable gives that Google does not, the first 10 customers.
- [ ] The 2-min YouTube video and public repo (no pre-event commits) are submitted by 18:00, with credits in the README.
- [ ] Final (3 min + 1): same spine, plus 30 s of "how it scales" and 30 s of tech depth.
