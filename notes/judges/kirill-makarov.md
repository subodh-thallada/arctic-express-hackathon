# Kirill Makarov (judge, Arctic Express Hackathon)

Owner topic: judge Kirill Makarov. Researched 2026-12-02 with web search/fetch only.

## Identity
- Same person as "Kirill (CTO, boat)", the judge of the Boat side challenge. VERIFIED by chaining sources:
  YC founder page lists "Kirill, Founder/CTO" of Boat with X/LinkedIn handle `luaroncrew`
  (https://www.ycombinator.com/founders/4016415-kirill); GitHub `luaroncrew` gives the name
  "Kirill Makarov", bio "cofounder ascii.dev", location France (https://github.com/luaroncrew).
  EveryDev also lists Kirill Makarov as co-founder/CTO of ASCII (ascii.dev) next to Anicet Nougaret, the CEO
  (https://www.everydev.ai/developers/ascii-dev, seen as a search snippet).

## Current role
- Co-founder and CTO of Boat (boat.dev): YC Fall 2026, Paris, team of 3, founded 2024. It sells clusters of cloud Ubuntu VMs
  for AI agents: browsers, desktops, persistent files, Docker. VERIFIED: https://www.ycombinator.com/companies/boat
- Boat looks like the rebrand of ASCII / ascii.dev (earlier name Dedale AI, product "box", a persistent Linux
  sandbox for agents). ASSERTED: from the EveryDev snippet plus the GitHub bio, not confirmed by Boat.

## Career history
- Past companies: Volvo, farswap, Ubikap, Yandex. VERIFIED (as listed on his YC profile): https://www.ycombinator.com/founders/4016415-kirill
- Education: University of Jyväskylä (Finland), INSA Lyon, IUT Lumière Lyon 2. VERIFIED (same YC page).
  A Finnish study stint may explain the link to Helsinki. ASSERTED.
- Dates and titles at each company: not found.

## Links
- LinkedIn: https://www.linkedin.com/in/luaroncrew/ (VERIFIED via YC page; not loaded)
- X: https://x.com/luaroncrew (VERIFIED via YC page; returned HTTP 402, posts not read)
- GitHub: https://github.com/luaroncrew (VERIFIED)
- Company: https://boat.dev, https://docs.boat.dev, https://x.com/boatdotdev (VERIFIED via YC page)

## What he has built
- **vibetrader** (pinned, Python, ~53 stars): fine-tunes InstructPix2Pix (SD 1.5) on rendered candlestick
  charts so it "draws" the next 4 candles, then reads a BUY/SELL/HOLD signal off the image, with Pixtral as an option.
  The README states its own limits up front: only 2 assets, one bearish window, no fees or Sharpe,
  27.5% directional accuracy despite a +108% backtest. VERIFIED: https://github.com/luaroncrew/vibetrader
- **0xCollateral-protocol** (pinned, TypeScript): no description. VERIFIED that it exists.
- Boat/ASCII: VM infrastructure for agents (see above).

## Hackathons
- Won the Mistral AI worldwide hackathon in Paris. ASSERTED: only a third-party directory snippet says so
  (everydev.ai). I found no Mistral or winner-list confirmation. Which project won is unknown.
- Judging history before this event: none found.
- At this event he judges every Boat-challenge entry before 19:30. The rubric: technical depth 50%, explanation plus live
  demo 50%. Boat must be the compute. Every speed/size claim needs a baseline and a rerunnable script.
  VERIFIED: notes/HACKATHON.md (from the iterate.inc page).

## Taste (inferred)
- Rewards unusual, technically weird ideas ("Anti-SaaS, build something absurdly technical"). VERIFIED (challenge text).
- Shows a hacker-researcher streak: the image-diffusion-for-trading idea is novel, and its README is candid about the evidence.
  He would likely respect honest limits and dislike inflated numbers. ASSERTED (inferred from one README).
- As a founder of agent-VM infrastructure he will look for real use of fork/snapshot, parallel VMs and pushing one VM hard.
  A Boat VM used only as a web host will probably lose. ASSERTED (inferred from the rubric).

## How to pitch to him
- Make Boat the engine: fork hundreds of VMs, or snapshot and restore agent state. Show the CLI/SDK calls live.
- Bring a baseline and a script he can rerun, e.g. `make bench`, with before/after numbers. The rubric requires it.
- State the limits the way his own README does: what you measured, what you did not, the sample size.
- Spend half the time on the live demo. Depth counts only if he can see it run.
- Ask him for credits early and mention any agent-infra pain you hit. That is product feedback he can use.

## Round 2: hackathon history and taste

Searched 2026-12-02 (WebSearch/WebFetch only).

- VERIFIED (https://github.com/luaroncrew?tab=repositories): 53 public repos. Several are hackathon entries: `ETHGlobal_Paris_project` (Jul 2023), `ETH_Global_Online_Loyo` + `Loyo` Solidity (Oct 2023), `ETH_Global_Brussels_Features_List` ("monorepo for a hackathon project", Jul 2024), `ETHGlobal_Cannes_submission` + `self-integration-ethglobal` (Jul 2025), `summer-vibe-hack` (Jul 2026). He is a repeat ETHGlobal competitor: at least four events from 2023 to 2025.
- VERIFIED (https://github.com/luaroncrew/ETHGlobal_Cannes_submission): "ETH Global Cannes 2025 - Selfcare". Federated learning across hospitals to predict life expectancy, with a Node/Express and Next.js stack. The repo states no prize.
- VERIFIED (https://github.com/luaroncrew/summer-vibe-hack): "Social wall for hackathon builders, powered by Mistral Vibe". Teams run a `/summer-vibe` skill to post their project. The README names no event and gives no result. ASSERTED: the Jul 2026 date and the name suggest a Mistral summer vibe hackathon (a Mistral Vibe Hackathon SF exists: https://luma.com/mistral-summer-vibe-hackathon-sf). The tool may have been built for an event rather than entered as a contestant.
- NOT FOUND: no source ties him to a Mistral hackathon win. Searches for his name with "Mistral hackathon" and on the ETHGlobal showcase returned nothing. The "won a Mistral hackathon" claim stays ASSERTED/unverified.
- VERIFIED (https://github.com/luaroncrew/vibetrader, 53 stars): his most-starred repo. It fine-tunes InstructPix2Pix to draw future candlesticks and reads BUY/SELL/HOLD from the drawing. The README leads with its caveats: 27.5% directional accuracy, two assets, one bearish window, no fees, no drawdown/Sharpe, "Not financial advice".
- VERIFIED (repo list): forks of `claude-code`, `happy`, `happy-cli` (Claude Code on mobile), several "Made with Ariana IDE" repos (2025), a fork of `runnersbench` (GitHub Actions runner benchmarks, Nov 2026), and `boat-actions-probe-public`.

Taste (inferred from the evidence above only):
- He likes odd, playful ideas (drawing charts with an image-edit model) and reports the numbers honestly, limits included. Expect him to reward stated limits and penalise inflated claims.
- He is an agent/dev-tool power user (Claude Code forks, Ariana, Mistral Vibe skills) and currently benchmarks CI runners. He will understand an agent-infra or benchmark demo, and he knows hackathon pace from ETHGlobal.

## Round 3: full LinkedIn profile (read in Chrome, 2026-12-02, VERIFIED)

LinkedIn: linkedin.com/in/luaroncrew
- Co-founder @ Boat since Jul 2025 (Paris/remote), YC F26.
- Before: software engineer Volvo Group (Lyon, 2023–25); full-stack at Ubikap (Angular/Node, API performance work); co-founder farswap (crypto trading optimisation, wrote a white paper, NEAR accelerator, pitched VCs); Yandex contract assessor rating CS search relevance.
- **Taste:** quantitative, crypto/trading background plus search relevance. Rewards measured performance gains and honest numbers (fits the Boat rubric: 50% depth, 50% explanation/demo).

## Round 4: recent writing (2026-12-02)

- GitHub luaroncrew: VERIFIED (https://github.com/luaroncrew). Pinned repos are vibetrader (Python, 53 stars) and 0xCollateral-protocol (TypeScript). Neither has a description, and there is no recent agent work in public.
- No personal posts found. For his company's messaging, see notes/sponsors/boat.md Round 4.

## Round 4: GitHub repos read 2026-12-03 (github.com/luaroncrew, public API)
- vibetrader (53 stars), VERIFIED from README: fine-tunes an image diffusion model on candlestick charts to draw future candles; reports backtests with the weak number stated openly (27.5% directional accuracy). Confirms the taste for technically odd ideas with measured results.
- Other repos: several ETHGlobal hackathon submissions, clawra-marketplace, boat-actions-probe-public.
