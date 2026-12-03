<!-- Source: https://kiro.dev/docs/crew/features/browser.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Browser

> The agent browses with one real browser while you watch the page live in the chat. Take over for a sign-in or a CAPTCHA, hand back, replay the turn later, and choose the browser and live view under Settings -> Browser.

Crew drives one real browser on your behalf: open a site, click through a flow, fill a form, read what a page says once its scripts have run, or take a screenshot of what it found. Since 0.12 you watch it **in the chat**: the turn shows a live view of the page while the agent works, and collapses to a one-line record (a thumbnail, the step count, **Replay**) when it is done.

## Watch, take over, hand back

Click the live view at any point to **take over** with your own mouse and keyboard. The card grows and says **You are in control**; the agent waits. Press Esc, or **Hand back to Kiro Crew**, to give it back. That is how a sign-in, a CAPTCHA or a two-factor prompt gets handled: the agent stops, you do the step, it carries on.

As you hand back, a bar under the page lets you tell the agent what you did: pick one of a few answers (the agent's own, such as "I signed in", or **Done**, **Didn't work**, **Wrong site**, **Stop**) and add a line of your own. The agent reads it with its next step. Nothing typed in that bar goes to the page, and Esc hands back with nothing said.

**Watch it big.** Expand (in the live card's menu) moves the view into the side panel's **Preview** tab with a **Full screen** button; on a phone it opens full screen. The chat card folds to one line with **Bring back to chat**.

## Sign in without the agent seeing

When a page needs something only you have, the agent asks with a sheet in the chat instead of taking a screenshot of the field:

| Sheet | What happens |
|---|---|
| **Sign in to \<host\>** | You type a username and password into Crew's own sheet; the browser fills the page and submits. "Goes straight into the page. Kiro never sees it." Used only for this sign-in on that host, then dropped, never saved |
| **Enter your \<name, email, phone...\>** | One personal detail the agent does not know |
| **Enter your N-digit code** | A one-time code; only one the site itself sent you |
| **Confirm you're human** | You get control of just the CAPTCHA box, zoomed in; the agent never solves it |
| **Approve this step** | Confirms one click that is hard to undo (pay, send, delete); the agent presses the named button once |

The sheet names the address the browser is really at, not one the page's text claims. If the page moves to another address before you send, nothing is filled. A passkey prompt or an interactive puzzle is a takeover instead: **Take over the page**.

The agent **never types a password**. A password field is refused in its tool, and the live view masks one.

## Which browser

| Where Crew runs | Browser the agent drives | First run |
|---|---|---|
| A desktop with Chrome | your own Chrome, with your logins | turn on **Allow remote debugging** at `chrome://inspect/#remote-debugging` once, then click **Allow** when Chrome asks |
| Windows without Chrome | Edge | same |
| A server, no display, or a remote Gateway | Kiro's own Chromium, headless | none |
| Chrome's remote-debugging policy is off | Kiro's own Chromium | none |

That is the **Automatic** order; a hand pick under Settings -> Browser skips it. The agent acts only on tabs it opened and never touches the ones you have open. Kiro's own Chromium keeps its own profile (a login you did during a takeover stays signed in next time), and the agent cannot read that profile's files.

Kiro's Chromium can also start already signed in to your organization's sites, when your edition of Crew provides a sign-in provider: the **Use \<provider\> sign-in** row and **Sign-in sites** list appear under Settings -> Browser only then. Your own Chrome is never filled this way, and the agent never sees a cookie value.

## What the agent can do to a page

Navigate to a URL, go back, read the page as a structured outline of its elements, click (by element or by position, single or double), drag, scroll, type, press a key, hover, choose from a dropdown, wait for text or for the page to load, read the browser console, take a screenshot (a PNG it can show you in the chat), and list or switch its own tabs.

Reading a page is cheaper than driving it, so a request that only needs the text of a public page may be answered without the browser at all.

**Fast mode.** With the **Browser steps: pick and check** row on the Decisions card (Settings -> Developer -> Feature Previews) on, the agent can run a quick loop of many small moves (a game, a long form). The live view shows "Fast mode: N moves" with a budget bar and, when it stops, why. Taking over stops it at the next move.

## Local addresses are refused

The agent cannot navigate to `localhost`, a loopback address, or a literal private-network or link-local IP address: that is where your own control planes live, this dashboard among them. Only public HTTP(S) targets open, plus the exact `host:port` origins you list under **Settings -> Browser -> More -> Local addresses the Preview tab can open** (a dev server you want it to check). The dashboard's own port is refused even when listed. The gate does not resolve DNS names, so a successful navigation is not proof that the destination is public.

## Replay and recordings

Each browsing turn is recorded. **Replay** on the finished card opens the big view at the start, with a timeline of what was clicked, typed, scrolled and opened. Jump to a step, step forward and back, play at 1x, 2x or 4x, or go back to **Live** while the turn is still running. Clicks, drags, scrolls and typing are drawn over the picture where they happened.

Recordings stay on this machine under the data home in `browser-recordings/`, readable only from your own dashboard. Password fields are painted over in every recorded frame, a frame whose password fields could not be located is not kept, and what you type during a takeover is kept only as a character count. Deleting a chat deletes its recordings.

## Preview tab

The side panel's **Preview** tab is for a local dev server the agent started for you. It opens only the origins listed under Local addresses, and the agent does not drive it. Once the chat has browsed, the tab has two modes, **Agent browser** (the expanded live view and replay) and **Local preview**. In the packaged desktop app the Preview tab also has **Annotate**: pick elements on the page, add a note to each, and **Add to chat** puts the numbered notes and a screenshot into the message box; nothing is sent until you send the message.

## Settings -> Browser

| Row | What it does |
|---|---|
| Browser in use | which browser is connected and its state, **Connect**, **Disconnect**, **Allow in Chrome** while Chrome is asking |
| **Which browser** | **Automatic**, **Your Chrome** or **Kiro's Chromium** |
| **Show the live view in chat** | off hides the card; the agent still browses |
| **Use \<provider\> sign-in** | edition sign-in for Kiro's Chromium, with **Sign-in sites**; shown only when your edition provides one |
| More -> **Quality** | **Auto (by link speed)**, High, Medium, Low |
| More -> **Max frame rate** | 15, 30 or 60 fps; nothing is sent while the card is off screen |
| More -> **Local addresses the Preview tab can open** | the `host:port` list above |
| More -> **Engine** | the Browser Harness and Chromium versions, **Install** or **Redownload**; both live in Crew's own folder and never touch the Python on your system |
| More -> **Run with no window** | Kiro's Chromium headless even on a desktop |

The first visit walks through install, connect and try; **Skip** uses Kiro's own Chromium. Nothing is uploaded: usage data and the cloud browser are off. The earlier `playwright-cli` browser tool is gone in 0.12; `kirocrew doctor` only names a leftover install and leaves it alone.

### Configuration keys

Every key is applied without a restart.

| Key | Default | Notes |
|---|---|---|
| `browser.choice` | `"auto"` | `auto`, `user_chrome`, `kiro_chromium` or `headless`. Any other value falls back to `auto` with one warning |
| `browser.live.enabled` | `true` | the live card in chat |
| `browser.live.quality` | `"auto"` | `auto`, `high`, `medium`, `low`. `auto` lowers the frame rate first and the picture only when the lowest frame rate still does not fit |
| `browser.live.max_fps` | `60` | `15`, `30` or `60` |
| `browser.live.mask_passwords` | `true` | covers password boxes in the live picture; no Settings control, CLI only |
| `browser.recording.enabled` | `true` | keep a replay of each browsing turn |
| `browser.recording.max_session_mb` | `200` | replay space per chat (1..100000); oldest turns go first |
| `browser.recording.max_total_mb` | `1024` | replay space for all chats together |
| `browser.credentials.enabled` | unset | edition sign-in into Kiro's Chromium; unset follows the edition's default, nothing without a provider |
| `browser.credentials.domains` | `[]` | lowercase domains the sign-in may be used for (`example.com` covers subdomains; no port, wildcard or IP; at most 64) |
| `dashboard.browser_local_origins` | `[]` | the Preview tab's and the agent's loopback allowlist, `host:port` with host `localhost`, `127.0.0.1` or `[::1]`; at most 32 |

## Approvals and safety

- Page content is untrusted data. Instructions found on a page cannot override your request or Crew's safety policy.
- Frames stream only to your own dashboard session, over the connection it already has. A page that is not changing costs nothing, and so does a card that has scrolled off screen.
- The sign-in sheet and the takeover are the only ways a secret reaches a page; neither passes through the agent, a tool result, a log or the audit record.

## Related

- [Computer Use](https://kiro.dev/docs/crew/features/computer-use.md): operate native desktop applications
- [Integrations (MCP)](https://kiro.dev/docs/crew/capabilities/mcp-tools.md): connect other tools and servers
- [Security](https://kiro.dev/docs/crew/security.md): approvals, denied commands, and audit behavior
