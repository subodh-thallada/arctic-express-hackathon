# YC vertical-agent companies as build inspiration

Owner topic: YC companies whose shape fits a CREEM (payments, credits, agent marketplace) + Keenable (SELECT sourced tables, Time Machine, Monitors) hackathon build.
Every entry below was checked by fetching its ycombinator.com/companies page on 2026-12-02 (batch and one-liner come from that page).
Dropped: `andustry` and `soff` slugs now redirect to other companies (Standard Gaussian, Westgate), so neither is listed.
Judge fit is my reading of notes/sponsors/project-a.md and transition-vc.md, not anything the judges said.

| # | Company | Batch | What it does (YC page) | CREEM+Keenable hackathon version | Judge |
|---|---|---|---|---|---|
| 1 | [Paces](https://www.ycombinator.com/companies/paces) | S22 | Agentic AI for siting, interconnection and permitting of power and data-centre projects | Keenable SELECT builds a sourced table of grid-queue / permitting rules per site; Monitors alert on moratorium or queue changes; CREEM sells per-site reports with credits | Transition VC, Natalie Chan (data centres) |
| 2 | [Spark](https://www.ycombinator.com/companies/spark) | W24 | AI-powered workflows for energy infrastructure (permitting from local docs + interconnection queues) | Time Machine diff of county zoning/ordinance pages ("what changed since we filed"); CREEM pay-per-diff | Transition VC |
| 3 | [Usul](https://www.ycombinator.com/companies/usul) | S24 | AI platform to win defence and government contracts across 60+ countries | Agent scans EU/Nordic tender portals into a SELECT table, Monitors push new matches; CREEM subscription with credit-metered bid drafts | Project A (defence, regulated) |
| 4 | [Lumari](https://www.ycombinator.com/companies/lumari) | X25 (Spring 2025) | AI digital workers for supply chain / direct-materials procurement, RFQ to order | Agent researches suppliers for a BOM line (SELECT with source per price/lead time), sends RFQs; CREEM charges per sourced quote | Project A (industrial), Natalie Chan (robots) |
| 5 | [Reframe](https://www.ycombinator.com/companies/usereframe) | W26 | AI-native hardware procurement marketplace for off-the-shelf and custom parts | Agent marketplace on CREEM: sourcing agents bid to fill a part request; Keenable gives cited availability/price; Monitors watch for restocks | Natalie Chan (robots), Project A (frontier tech) |
| 6 | [Waybill](https://www.ycombinator.com/companies/waybill) | S26 | Agentic procurement and inventory for deep-tech teams | Monitors on critical components (EOL notices, price jumps) for a robotics BOM; CREEM credits per alert/reorder | Natalie Chan, Project A |
| 7 | [Lio](https://www.ycombinator.com/companies/lio) | S23 | Multi-agent enterprise procurement: vendor research to delivery tracking | Vendor-research agent returns sourced comparison table; CREEM checkout executes the purchase | Project A |
| 8 | [Mandel AI](https://www.ycombinator.com/companies/mandel-ai) | S23 | AI coordination layer for manufacturers' supply chain (agents chase suppliers via email/ERP) | Supplier-risk monitor: Keenable Monitors on supplier news (strikes, sanctions, plant fires) per PO; CREEM per-supplier subscription | Project A (industrial), Transition VC |
| 9 | [GovDash](https://www.ycombinator.com/companies/govdash) | W22 | AI-native platform for government contractors to win bids and deliver after award | Compliance matrix built from a tender plus Time Machine check of amended tender docs; CREEM pay-per-bid | Project A |
| 10 | [Hazel](https://www.ycombinator.com/companies/hazel-2) | W24 | AI procurement software for US agencies, requirements to solicitation evaluation | Buyer-side: agent builds a sourced market-research table of vendors for a public RFP; CREEM as the bidder-pays side | Project A (regulated) |
| 11 | [Candor](https://www.ycombinator.com/companies/candor) | W25 | Helps (defence/deeptech) companies win government funding with AI | Monitors on grant/funding calls (EU, Business Finland, NATO DIANA) with sourced eligibility table; CREEM per-application credits | Project A, Transition VC (climate grants) |
| 12 | [dili](https://www.ycombinator.com/companies/dili) | S23 | Automating compliance for construction (prevailing wage for federally funded energy/data-centre projects) | Time Machine on wage-rate and regulation pages to prove which rule applied on which date; CREEM per-project audit pack | Transition VC, Natalie Chan (data centres) |

## Top 5 for this judge panel
1. Paces: energy + data centres hits Transition VC and Natalie Chan at once; Monitors and Time Machine map naturally.
2. Usul: tenders + defence is Project A's core; SELECT tables of open tenders are a clean demo.
3. Lumari / Reframe (hardware sourcing): agent marketplace is CREEM's sharpest feature; robots angle for Natalie Chan.
4. Mandel AI (supplier-risk monitoring): Monitors are the product; industrial autonomy for Project A.
5. dili / Spark (regulation change over time): Time Machine is the unique Keenable feature and few teams will use it.

Sources: YC pages linked above; YC industry lists https://www.ycombinator.com/companies/industry/procurement and https://www.ycombinator.com/companies/industry/GovTech.
