# Kairos notch

A native macOS notch app: a live view of what Kairos is doing, mostly icons, few words. It stays
dark, and everything it draws sits inside the notch's black outline. The only thing it asks of you
is a drop: drag a file onto the notch to give Kairos more context.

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
melts into a violet-to-indigo glow along its foot. It opens with the first state and stays open.

- **Full panel** (508 wide, about 132 tall): the company's logo on a white tile (the source being
  read while researching, the news's subject from the decision on), one headline in news words
  ("Polar shipped usage billing. It is getting traction."), a sub-line with the mark of who does
  the work (Keenable, Higgsfield) and what Kairos does about it, the marks of what is read or
  watched top right with a small caption (the live counter, "2 of 3 set", "needs 80"), and one
  row with the six timeline discs (research, monitors, watching, decision, video, posted: done
  tinted, current ringed in violet with a pulsing halo, the rest dim) and the pills.
- **Pills inside the panel**, on the timeline's row (the reference floats them under the panel;
  the standing instruction is every button inside the notch, `KairosPanel.pillsInside`): Drop
  context and Open while working, the verdict in a decision, Reject and the filled violet Approve
  on a ready video, Open once posted.
- **Watching** slims the panel to one line: logo, "All quiet", a tiny violet pulse.
- Brand marks are bundled in `Sources/NotchApp/Resources/Brands`, byte for byte as their owners
  serve them; sources in its `SOURCES.md`.

## Endpoints

The app polls `GET http://localhost:<port>/api/notch/state` once a second, first on port 3100,
then on 3000. Only `phase` (or the older `state`: watching, generating, ready, posted) is
required; every other field is optional, and without it the notch says what the phase alone tells
it:

```json
{
  "phase": "research | monitors | watching | decision | generating | ready | posted",
  "sentence": "headline, as the server words it",
  "detail": "sub-line, as the server words it",
  "company": "creem.io",
  "competitors": ["Polar", "Paddle", "Stripe"],
  "source": "polar.sh/changelog",
  "subject": "Polar",
  "agent": "Keenable",
  "monitors": 5, "topics": 3, "pages": 12, "findings": 3,
  "jobs": [{ "name": "polar.sh", "state": "done | active | queued" }],
  "reason": { "event": "Polar shipped usage billing", "score": 86, "needs": 80,
              "kind": "event | trend", "passes": true, "signals": 4, "angle": "..." },
  "title": "Usage billing, in 30 seconds", "videoId": "v42", "duration": 18,
  "thumbnailUrl": "http://localhost:3100/thumbs/v42.jpg",
  "progress": { "done": 2, "total": 3 },
  "channels": ["LinkedIn", "X", "YouTube"], "postedTo": ["LinkedIn", "X"]
}
```

`POST /api/notch/approve` and `POST /api/notch/reject`, each with `{"videoId":"..."}`, on the port
that answered. An approval the server does not take reads as approved on this Mac; a rejected
video is hidden here at once either way.

`POST /api/notch/context`: one request per dropped file, `multipart/form-data` with the file in a
field named `file`. Any 2xx counts as taken.

**Open** opens `http://localhost:<port>/canvas`. If neither port answers with that shape, the notch
plays a built-in demo loop of about 33 seconds (creem.io, an event below the bar, then Polar's
launch or a trend, a video, posted), with nothing on the panel saying so.

## Credits

The notch code comes from the team's own [many-minions](https://github.com/glendonC/many-minions)
notch app (`notch/`): the OpenNook chrome set-up, the panel shape, the springs and content motion,
the dark backdrop, the primary button style and the single-instance guard. The minion mascots, the
sign-in flow and the run model were left out. The window itself is
[OpenNook](https://github.com/twinkling-reality/opennook) (Apache-2.0), a package dependency.
