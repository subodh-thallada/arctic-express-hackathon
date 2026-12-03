# Kairos notch

A native macOS notch app: a live view of what Kairos is doing, mostly icons, few words. It stays
dark, and everything it draws sits inside the notch's black outline. It asks only for what you
alone can give: the website, where and how often to post, a file for context, and in Review the
clicks on Make a video and Approve.

## Run

```sh
cd notch && swift run
```

Needs macOS 15 or newer and the Swift toolchain that ships with Xcode or the Command Line Tools.
The first build fetches OpenNook from GitHub (pinned in `Package.swift`). Quit with `Ctrl-C` in the
terminal. Tests: `swift test`.

## What it shows

The look is the many-minions expanded notch in the team's reference and the design sheet
(`notch-states.html`, slimmed by a quarter): a black panel that merges with the hardware notch and
melts into a violet-to-indigo glow along its foot. Every button sits inside the panel.

The flow is a state machine with the presenter in control, the same stops as the canvas (the
canvas is the source of truth; the notch mirrors `/api/notch/state`):

1. **idle**: "Paste your website", a field (paste, type, or drag a URL onto the notch), and two
   samples on the sub-line row, creem.io and keenable.ai, that start at a click.
2. **ask_channels**, right after the website while research already runs: "Where, and how
   often?", the LinkedIn and Instagram logos as chips (two channels only); a picked chip carries its posts a
   week (1x, 2x, 3x, 5x; a tap cycles), Done once one is picked. Picking a chip is connecting
   it: a short "Connecting" shimmer, then a tick and the account handle (the server's `handle`,
   simulated as "@creem_io" in the demo). Nothing about channels is asked later.
3. **research**, by itself and longest: the source being read on the tile, the marks of what is
   read top right, a live counter ("12 pages · 3 findings").
4. **ask_context**: "Any file to add?", a wide drop zone and Skip. It waits.
5. **monitors**, by itself, then **watching**: one slim line ("All quiet", "Last check 12:41"),
   calm for as long as nothing happens.
6. **decision**, only for what clears the bar: "Polar shipped usage billing. This might blow up.",
   "Confidence 87% · needs 80" with a ring counting up, three reasons, and the marks of the
   channels it goes to (one that used this week's posts sits out, "Instagram next week"). The tile
   is the reference video Keenable found (a 9:16 still with the mark of where it was posted) and
   the first chip says "Found by Keenable · 412k views · 2 days". An event below the bar is not
   shown at all: the notch stays in calm watching.
7. **generating**: the reference handed to Higgsfield (still, arrow, the Higgsfield mark with a
   spinning ring, "Remaking in your brand"), then 8. **ready** with the new video's thumb, then
   9. **posted**.

Two modes, the Review | Yolo toggle on the watching line (the canvas calls Yolo "Autopilot"):

- **Review**: every button waits for its click. Skip and Make a video at a decision, Reject and
  Approve on a ready video. Nothing moves past a visible button by itself.
- **Yolo** asks nothing and shows no buttons before posting. The panel stays folded (company logo
  and a tiny pulse) through the decision, the video and its approval, and opens only once something
  is posted: "Posted: Polar shipped usage billing", "Live on LinkedIn and Instagram · 0:18 · score 87", the
  thumb, the channel marks with ticks, Open and Take down. It folds again after about 6 s.

In a demo (the server's `demo: true`, or the built-in demo) a quiet bolt pill on the watching line
is the presenter's Simulate: a click makes something happen; hold or Option-click for Next step
and Restart. A click on the headline is Next step.

Brand marks are bundled in `Sources/NotchApp/Resources/Brands`, byte for byte as their owners serve
them; sources in its `SOURCES.md`.

## Endpoints

The notch polls `GET <base>/api/notch/state` every 700 ms. `<base>` is `KAIROS_FRONTEND_URL`, by
default `http://localhost:3100`. A new `phase` or `seq` is a new moment to animate. Only `phase`
is required; every other field is optional.

```json
{
  "phase": "idle | ask_channels | research | ask_context | monitors | watching | decision | generating | ready | posted",
  "headline": "the server's headline, used as is",
  "subline": "the server's sub-line, used as is",
  "company": { "name": "Creem", "domain": "creem.io", "logoUrl": "https://..." },
  "sources": [{ "name": "polar.sh", "logoUrl": "https://..." }],
  "counter": "12 pages · 3 findings",
  "reason": { "id": "ev-1", "event": "Polar shipped usage billing", "score": 87, "threshold": 80,
              "angle": "...", "reasons": ["...", "...", "..."] },
  "reference": { "thumbUrl": "https://...", "sourceName": "LinkedIn", "sourceLogo": "https://...",
                 "views": "412k or 412000", "ageLabel": "2 days", "format": "founder to camera, 18s",
                 "url": "https://..." },
  "video": { "id": "v42", "thumbUrl": "https://...", "durationSec": 18 },
  "channels": [{ "name": "LinkedIn", "picked": true, "perWeek": 3, "usedThisWeek": 1,
                 "handle": "@creem_io", "state": "pending | posted" }],
  "mode": "review | autopilot",
  "seq": 123,
  "demo": true
}
```

`reference` may also sit inside `reason`. A number in `counter` counts findings. A `reason` passes
when `score >= threshold`; a decision that does not pass shows as watching. A
field of an unexpected type (a number where words are expected) is read as missing; it never
costs the rest of the state.

| Press | Request |
| --- | --- |
| Website entered | `POST /api/notch/start {url}` |
| Done on the channels | `POST /api/notch/channels {picked: [{name, perWeek}]}` |
| A file dropped | `POST /api/notch/context {name, text}`, one per file (text, or a PDF's text) |
| Skip, or a file dropped on the context question | `POST /api/notch/continue` |
| Make a video / Skip at a decision | `POST /api/notch/make {eventId}` / `POST /api/notch/skip {eventId}` |
| Approve / Reject | `POST /api/notch/approve {videoId}` / `POST /api/notch/reject {videoId}` |
| Review / Yolo | `POST /api/notch/mode {mode: "review" or "autopilot"}` |
| Take down, on Yolo's post | `POST /api/notch/takedown {videoId}` |
| Simulate | `POST /api/notch/simulate {kind: "event" or "next" or "restart"}` |

An approval the server does not take reads as approved on this Mac; a rejected video is hidden here
at once either way. **Open** opens `<base>/canvas`.

When the frontend does not answer, the notch plays a built-in demo with the same stops, silently.
It never runs by itself: it sits at idle until the person acts, waits at every button and in
watching, and only research, monitors, the video and posting move on their own. The company is
`KAIROS_DEMO=creem` (default) or `keenable`; a website naming either picks it.

## Credits

The notch code comes from the team's own [many-minions](https://github.com/glendonC/many-minions)
notch app (`notch/`): the OpenNook chrome set-up, the panel shape, the springs and content motion,
the dark backdrop, the primary button style and the single-instance guard. The minion mascots, the
sign-in flow and the run model were left out. The window itself is
[OpenNook](https://github.com/twinkling-reality/opennook) (Apache-2.0), a package dependency.
