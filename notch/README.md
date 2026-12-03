# Kairos notch

A native macOS notch app. It sits around the MacBook camera and tells you where Kairos is with the
next video: watching for a trend, generating a video, a video ready to approve, or posted.

## Run

```sh
cd notch && swift run
```

Needs macOS 15 or newer and the Swift toolchain that ships with Xcode or the Command Line Tools.
The first build fetches OpenNook from GitHub (pinned in `Package.swift`). Quit with `Ctrl-C` in the
terminal. Tests: `swift test`.

## States

| `state`      | Notch                                                                   |
| ------------ | ----------------------------------------------------------------------- |
| `watching`   | Collapsed, a dim dot breathing slowly                                   |
| `generating` | Collapsed, an amber arc turning                                         |
| `ready`      | Opens by itself: trend title, channel, **Approve**, **Reject**, **Open** |
| `posted`     | Collapsed, a green check                                                |

The notch stays black in every state, and every control is drawn inside its outline.

## Endpoints

The app polls once a second, first on port 3100, then on 3000:

- `GET http://localhost:<port>/api/notch/state` →
  `{"state":"watching|generating|ready|posted","title":"...","videoId":"...","channel":"..."}`
- `POST http://localhost:<port>/api/notch/approve` with `{"videoId":"..."}` when you press Approve.

**Open** opens `http://localhost:<port>/canvas` in the default browser. **Reject** has no endpoint
yet: it only hides that video on this Mac until another one is ready.

If neither port answers with that shape, the notch plays a built-in demo loop (marked "Demo" in the
open panel): watching, generating, ready (held until Approve or Reject), posted, and round again.
So it can be shown without the web app running.

## Credits

The notch code comes from the team's own [many-minions](https://github.com/glendonC/many-minions)
notch app (`notch/`): the OpenNook chrome set-up, the panel shape, the springs and content motion,
the dark backdrop, the primary button style and the single-instance guard. The minion mascots, the
sign-in flow and the run model were left out. The window itself is
[OpenNook](https://github.com/twinkling-reality/opennook) (Apache-2.0), a package dependency.
