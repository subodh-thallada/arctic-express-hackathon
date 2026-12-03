# Kairos frontend: flow, scope and open points

Written 2026-12-03, about 14:25 EET. This is the current agreement for the frontend. It replaces the three-tab plan.

## The flow

1. **URL.** An empty screen with one field. A startup's website is typed in.
2. **Canvas.** The screen switches to one canvas, and the workspace builds itself.
3. **Company intelligence.** Kairos reads the site and fills in the company card.
4. **Drop files (optional).** Files dragged onto the canvas give it more context.
5. **Watching.** Source cards start watching the open web for trends.
6. **Trend.** When a trend crosses the line, a trend card appears with its score.
7. **Video.** Higgsfield generates the video.
8. **Approve or post.** A human approves on the video card, or Autopilot posts it.
9. **Memory.** The video lands in past videos, and the "learned" card updates.

## Scope

**In**
- Two screens only: the URL field and the canvas.
- Company card, editable, with constraints as chips.
- One card per watched source, showing live what it is reading.
- The path lighting up from source to check to trend to video.
- Video card with Approve and Reject on the card.
- Drag in a source or a file. Delete a card. Cards connect themselves.
- Past videos, and one "learned" card.
- Zoom, pan and fit to view. Cards can be dragged.
- Credits as a small pill in a corner.
- A staged build-up when the canvas opens.

**Out**
- Tabs, the left rail and separate pages.
- A separate knowledge graph view.
- Mascots and the many-minions shell.
- The notch. It comes later; the build keeps a hook for it.
- The plan page, the trend table, the overnight brief, the focus field, search, settings and a theme switch.
- Hand-drawn connectors and a note block.

## Look

- Light mode.
- Clean and structured: a grid, consistent sizes, lots of space.
- Little text on cards. Details show when a card is selected.
- Icons, not words, in the dock and controls.
- No logo. Just the word "Kairos".
- References are saved in `notes/inspo/kairos-refs/`.
- Rejected: the mid-grey canvas with dark glass cards. It was messy, with mixed sizes and too much text.
- The final look is being chosen from four design directions.

## Points grilled, with the recommendation for each

The team confirmed these recommendations on 2026-12-03.

1. **Monitoring LinkedIn is not possible.** Keenable cannot read LinkedIn, or in-app Instagram and TikTok trend counts. Source cards show what it really reads: competitor changelogs and blogs, news, Reddit, Hacker News, YouTube and public trend pages. LinkedIn, X and Reels appear only as places to post.
2. **"Post it straight" against "pay only for a yes".** One switch on the canvas: Review or Autopilot. The demo runs in Review, so the Approve moment and the credit move are seen, then flips to Autopilot once.
3. **The wait for the video.** Higgsfield takes a minute or more per clip. The video card appears at once in a generating state, with the script and caption already readable. For the demo the clip is made beforehand and replayed.
4. **What "posted" looks like.** A preview card on the canvas with the channel and a link. It is real only if one channel works in the backend; otherwise it is marked as sample.
5. **How much company intelligence is shown.** The card shows the name and three chips. Small dots appear inside the card for each page read. Clicking the card shows the full detail.
6. **What a dropped file changes.** The file becomes a small card connected to the company, and one new chip appears on the company card. It is marked "considered next run".

## Video generation and the notch

- While a video is being made, the canvas shows only that generation is going on. When it is ready, the video pops into the canvas on its card.
- The notch is a notification only, in the style of many-minions: it says a video is ready and lets the user approve or open it. The canvas stays the place where the work is seen. The notch comes after the canvas works.

## Earlier points, same status

- **What a dragged-in block changes today.** A source starts a real watch if the backend supports it. A file or a constraint is stored and marked "considered next run".
- **What is live in the demo.** Reading the typed website and the credit move on Approve are live. The trend and the video are a replay, labelled as a replay.
- **Past videos.** They are memory only for now. Reusing the customer's own clips is a later feature.
- **Keenable Time Machine.** It is early access. Show its label on a trend only if it actually answers; otherwise leave it off.

## For the backend

- The frontend is in `frontend/`. Run it with `npm --prefix frontend install && npm --prefix frontend run dev`.
- `frontend/README.md` lists every call the frontend makes, the live event stream, and the setting that points it at the backend.
- Needed from the backend: source add and remove, constraints, context files, the score with its parts, video state (generating, ready), and the result of a post.
