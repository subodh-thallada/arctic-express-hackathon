# SproutPass (Caesar's past project) as idea source

Source: https://devpost.com/software/sproutpass, read in Chrome 2026-12-02 (VERIFIED). Built by Freja R, Caesar Zhou, Yujing Wei
at LA Hacks AI Hackathon 2026. **Winner: Visa "Future of Shopping" track; runner-up: Photon iMessage.**

## What it is
Resale of outgrown baby clothes through "companions" (agents), one per family. A parent sends a photo or message; AI extracts
garment details and needs (size, category, budget) and asks for confirmation. Companions match one family's listing to another's
need; the seller authorises by sharing the listing, **the buyer keeps final approval**; then an ownership update and a receipt.
Payment was **simulated** (no Visa API, no money moved), and the write-up says so plainly on every screenshot.

## What transfers to CREEM + Keenable
- Two agents negotiate, a human approves, money moves: the same loop, now with a **real** CREEM test-mode payment where SproutPass had a simulation. "Connect real payments" is their own stated next step.
- Keenable fills the gap SproutPass had: the fair resale price. SELECT builds a sourced table of what the same item sells for used and new; Time Machine shows the price trend.
- Their honesty pattern (label what is simulated, confirm what AI cannot know, separate "sent" from "delivered") matches what the CREEM CTO and Natalie Chan reward.

## Open point
CREEM is for digital products (docs: SaaS, digital products, AI tools). Selling physical second-hand goods through CREEM may not be allowed.
Safer shape: the **digital** product is the agent's service (a priced, sourced offer or a match fee), paid in CREEM credits. Ask at the 10:30 workshop.
Rule check: the idea may be reused, the code may not ("Build entirely during the event. No prior commits").
