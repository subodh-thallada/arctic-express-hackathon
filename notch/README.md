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

Five steps, each an SF Symbol: company, intelligence, monitor, generation, distribution.

- **Collapsed:** the five step icons left of the camera, the active one lit and breathing. Right of
  the camera, the glyph of a source being read (for a moment), then a progress ring with its count
  while generating, a play sign for a ready video, a check once posted.
- **Expanded** (hover, click, a file dragged over it, or a video turning ready): the five steps
  larger with one short line each ("reading notion.com", "trend 84", "generating 2 of 3", "posted to
  LinkedIn" with the channel's glyph), the video's thumbnail when one is ready with small Approve,
  Reject and Open icon buttons, and the **Drop context** zone.

## Endpoints

The app polls once a second, first on port 3100, then on 3000.

`GET http://localhost:<port>/api/notch/state`. Only `state` is required; every other field is
optional and fills the live view when sent:

```json
{
  "state": "watching | generating | ready | posted",
  "title": "Sauna etiquette for first-timers",
  "videoId": "v42",
  "channel": "LinkedIn",
  "step": "company | intelligence | monitor | generation | distribution",
  "lines": { "company": "reading notion.com", "intelligence": "trend 84", "generation": "generating 2 of 3" },
  "source": "notion.com",
  "progress": { "done": 2, "total": 3 },
  "thumbnailUrl": "http://localhost:3100/thumbs/v42.jpg"
}
```

Without `step`, the active step follows `state` (watching → monitor, generating and ready →
generation, posted → distribution). Without a step's line, the notch says what `state` alone tells
it, or nothing.

`POST http://localhost:<port>/api/notch/approve` with `{"videoId":"..."}` when Approve is pressed.

`POST http://localhost:<port>/api/notch/context`: one request per dropped file,
`multipart/form-data` with the file in a field named `file` (its file name and content type set).
Any 2xx counts as taken; the drop zone then shows a check and the file's name.

**Open** opens `http://localhost:<port>/canvas` in the default browser. **Reject** has no endpoint
yet: it only hides that video on this Mac until another one is ready.

If neither port answers with that shape, the notch plays a built-in demo loop, marked DEMO in the
open panel: it walks the five steps, holds at a ready video until Approve or Reject, posts, and goes
round again. A drop in demo mode is shown as taken without being sent anywhere.

## Credits

The notch code comes from the team's own [many-minions](https://github.com/glendonC/many-minions)
notch app (`notch/`): the OpenNook chrome set-up, the panel shape, the springs and content motion,
the dark backdrop, the primary button style and the single-instance guard. The minion mascots, the
sign-in flow and the run model were left out. The window itself is
[OpenNook](https://github.com/twinkling-reality/opennook) (Apache-2.0), a package dependency.
