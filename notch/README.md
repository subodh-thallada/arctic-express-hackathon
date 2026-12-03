# Kairos notch

A native macOS notch app for one thing: saying yes or no. It stays folded and dark, and opens by
itself only when a video needs your yes, and for a moment when something is posted. It takes no
other input: the website, the channels, files and the mode are given on the website (D-017).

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

The notch mirrors `/api/notch/state`; the canvas is the source of truth and the only place input
is given.

| Moment | The notch |
| --- | --- |
| **idle**, **ask_channels**, **ask_context**: the website is asking for the site, the channels or a file | Folded. Opened by hand it is one line ("Start on the website", "Pick your channels on the website", "Add a file on the website") with Open, which opens the canvas |
| **research**, **monitors**, **watching**, **generating** | Folded. Opened by hand it shows the stop and Open; watching is one slim line ("All quiet") |
| **decision**, only for what clears the bar | Opens by itself in Review: "Polar shipped usage billing. This might blow up.", "Confidence 87% · needs 80" with a ring counting up, three reasons, the reference video Keenable found as the tile, and Skip and Make a video. An event below the bar is not shown at all |
| **ready** | Opens by itself in Review: the new video's thumb, Reject and Approve |
| **posted** | Opens by itself, then folds after about 6 s. In Yolo: "Posted: Polar shipped usage billing", the channel marks with ticks, Open and Take down |

Two modes, set on the canvas (it calls Yolo "Autopilot"); the notch only follows `mode`:

- **Review**: the notch opens for each yes it needs and waits for the click.
- **Yolo** needs no yes, so the notch stays folded through the decision, the video and its approval,
  and opens only once something is posted.

In a demo (the server's `demo: true`, or the built-in demo) a quiet bolt pill on the one-line panel
is the presenter's Simulate: a click makes something happen (before watching, it stands in for the
website's step); hold or Option-click for Next step and Restart. A click on the headline is Next
step.

Brand marks are bundled in `Sources/NotchApp/Resources/Brands`, byte for byte as their owners serve
them; sources in its `SOURCES.md`.

## Endpoints

The notch polls `GET <base>/api/notch/state` every 700 ms. `<base>` is `KAIROS_FRONTEND_URL`, by
default `http://localhost:3100`. A new `phase` or `seq` is a new moment to animate. Only `phase`
is required; every other field is optional.

```json
{
  "phase": "idle | ask_channels | research | ask_context | monitors | watching | decision | generating | ready | posted",
  "headline": "the server's headline, used as is (not in idle, ask_channels, ask_context)",
  "subline": "the server's sub-line, used as is (same exception)",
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
| Make a video / Skip at a decision | `POST /api/notch/make {eventId}` / `POST /api/notch/skip {eventId}` |
| Approve / Reject | `POST /api/notch/approve {videoId}` / `POST /api/notch/reject {videoId}` |
| Take down, on Yolo's post | `POST /api/notch/takedown {videoId}` |
| Simulate | `POST /api/notch/simulate {kind: "event" or "next" or "restart"}` |

An approval the server does not take reads as approved on this Mac; a rejected video is hidden here
at once either way. **Open** opens `<base>/canvas`.

When the frontend does not answer, the notch plays a built-in demo with the same stops, silently.
It never runs by itself: it sits at idle, and at the two questions the website would ask, until
the presenter's Simulate moves it on; it waits at every button and in watching, and only research,
monitors, the video and posting move on their own. It always plays Review. The company is
`KAIROS_DEMO=creem` (default) or `keenable`; a website naming either picks it.

## Credits

The notch code comes from the team's own [many-minions](https://github.com/glendonC/many-minions)
notch app (`notch/`): the OpenNook chrome set-up, the panel shape, the springs and content motion,
the dark backdrop, the primary button style and the single-instance guard. The minion mascots, the
sign-in flow and the run model were left out. The window itself is
[OpenNook](https://github.com/twinkling-reality/opennook) (Apache-2.0), a package dependency.
