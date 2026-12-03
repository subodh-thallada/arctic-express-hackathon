# Design inspo

Copied 2026-12-02 for reuse; reference only, not Helsinki's design. Ids like D-/Q- below belong to body-explained, not this repo.

## Sources
| Here | From |
|---|---|
| body-explained-frontend/ | bigberlin2/body-explained/frontend_references (same files as firstmate/projects/body-explained/frontend_references) |
| body-explained-brand/ | bigberlin2/body-explained/docs/brand |
| firstmate/artem-reference-1440x900.png | firstmate/data/diaphana-step1/artem-reference-1440x900.png |
| Section A below | bigberlin2/body-explained/docs/DESIGN.md |
| Section B below | bigberlin2/body-explained/docs/FRONTEND.md |
| Section C below | bigberlin2/body-explained/notes/DESIGN_SURVEY.md (glendonC repos surveyed 2026-11-28) |

## A. Design (from bigberlin2/body-explained/docs/DESIGN.md)

<!--
Status: current - changes when the look changes; tokens here are what web/ uses
Checked against: 068ae8e
-->

### 1. Direction
Calm, light, lavender liquid glass with a particle body, modelled on glendonC's seorak site (frontend_references/12, 13), with the live-room layout of equipped (frontend_references/01-03). Medical without hospital coldness: soft, readable, trustworthy. Evidence per repo: notes/DESIGN_SURVEY.md.

**Update 2026-11-28 (knee demo):** the field is now the saturated violet of equipped (frontend_references/16-22), not this light lavender; exact colours, glass, pills and mark colours are in docs/FRONTEND.md section 4, which wins where the two differ. The glass recipes below (5, 5.1-5.3) still hold. Second mark colour is blue, not yellow (D-019).

### 2. Stack
- React 19 + TypeScript + Vite (matches human-atlas, notes/HUMAN_ATLAS.md).
- Plain CSS with custom properties and CSS Modules. No Tailwind, no UI kit: every glendonC web repo does this (notes/DESIGN_SURVEY.md).
- motion (Framer Motion successor) for UI transitions; three.js for 3D.
- Icons: lucide-react.

### 3. Type
| Role | Font | Weights | Notes |
|---|---|---|---|
| Display + body | Figtree | 300, 400, 500 | seorak; headline 300-400, large, tight leading |
| Mono (labels, ids, timings, code) | IBM Plex Mono | 400, 500 | seorak, siterra, 1321 |

Load via @fontsource (`@fontsource/figtree`, `@fontsource/ibm-plex-mono`). Never above 500. Eyebrow labels: mono, uppercase, tracking .14em.

### 4. Colour (from seorak.app CSS, VERIFIED 2026-11-28)
```css
--field: #fbfbfc;               /* page */
--ink: #121317;
--muted: rgba(18,19,23,.58);
--faint: rgba(18,19,23,.40);
--hairline: rgba(18,19,23,.08);
--accent: #a896d4;              /* lavender; alt #b9a8e0 */
--mesh: radial-gradient(120% 78% at 50% -10%, rgba(168,150,212,.32) 0%, transparent 56%),
        radial-gradient(72% 56% at 6% 0%,   rgba(150,182,222,.30) 0%, transparent 52%),
        radial-gradient(72% 56% at 94% -2%, rgba(228,196,214,.28) 0%, transparent 52%),
        linear-gradient(180deg, #f5f2fa 0%, #fbfbfc 50%, #f6f3fb 100%);
```
Medical marks on top of this: damaged `#e23d2d` (1321 stop red), important `#3b5bdb` (blue, D-019: F13 draws the ligaments yellow), unclear status `#f5b82e` on cards and rings only. Use them only for marks, never for chrome.

### 5. Liquid glass (the clean buttons)
No framework: it is plain CSS. Four layers: a gradient fill with a white highlight, a gradient rim drawn with the mask-composite border trick, inset highlight shadows, and backdrop blur.
```css
--glass-fill: radial-gradient(132% 92% at 16% -14%, rgba(255,255,255,.6) 0%, rgba(255,255,255,0) 46%),
  linear-gradient(168deg, color-mix(in srgb, var(--accent) 16%, rgba(255,255,255,.72)) 0%,
                  rgba(255,255,255,.5) 48%, rgba(248,248,252,.46) 100%);
--glass-rim: linear-gradient(145deg, rgba(190,198,214,.5) 0%, rgba(255,255,255,.95) 30%,
  rgba(206,198,220,.46) 50%, rgba(255,255,255,.92) 70%, rgba(186,194,212,.5) 100%);
--glass-shadow: 0 14px 34px rgba(15,18,28,.12), 0 1px 0 rgba(255,255,255,.72) inset, 0 -1px 0 rgba(255,255,255,.4) inset;
--glass-blur: blur(26px) saturate(135%);
--glass-fill-live: /* selected chip: accent 40% -> 20% */;
--glass-glow: 0 0 0 1px color-mix(in srgb, var(--accent) 42%, transparent), 0 8px 22px color-mix(in srgb, var(--accent) 28%, transparent);

.glass { position: relative; isolation: isolate; border: 0; border-radius: 14px;
  background: var(--glass-fill); box-shadow: var(--glass-shadow);
  backdrop-filter: var(--glass-blur); -webkit-backdrop-filter: var(--glass-blur); }
.glass::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
  background: var(--glass-rim);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; }
.glass.is-live { background: var(--glass-fill-live); box-shadow: var(--glass-shadow), var(--glass-glow); }
```
#### 5.1 Where the buttons come from (1321)
No framework and no library. glendonC writes them by hand in plain CSS in his repo glendonC/1321 (commit fd774b8):
- `src/styles/buttons.css`: `.button`, `.button-primary`, `.button-accent` and `.button-quiet`
- `src/styles/tokens.css` lines 79-99: the `--glass-*` tokens
- `src/styles/studio/identity.css` ~line 97: the gradient rim, drawn with `mask-composite: exclude`

The trick has three parts: (1) inset white top highlight and dark bottom shadow, (2) a soft drop shadow, (3) a translucent white gradient with `backdrop-filter` blur and saturation.
```css
.button { position: relative; display: inline-flex; min-height: 42px; align-items: center;
  padding: 0 18px; border-radius: 12px; font-size: .9rem; font-weight: 500; letter-spacing: .01em;
  box-shadow: inset 0 1px 1px rgba(255,255,255,.8), inset 0 -1px 2px rgba(19,54,52,.1), 0 14px 34px rgba(5,31,26,.14);
  transition: transform 160ms ease, background-color 160ms ease, color 160ms ease; }
.button:hover, .button:focus-visible { transform: translateY(-1px); }
.button-primary { background: linear-gradient(135deg, rgba(255,255,255,.94), rgba(255,255,255,.72)), rgba(255,255,255,.72);
  backdrop-filter: blur(18px) saturate(1.4); -webkit-backdrop-filter: blur(18px) saturate(1.4); }
.button-quiet { border: 1px solid var(--line-strong); background: rgba(255,255,255,.52);
  box-shadow: inset 0 1px rgba(255,255,255,.8), 0 8px 22px rgba(22,29,27,.05); }
/* 1321 glass shadow for panels */
--glass-shadow: inset 0 1px 1px rgba(255,255,255,.72), inset 0 -1px 2px rgba(23,59,58,.08), 0 18px 55px rgba(26,70,66,.12);
--glass-blur-compact: 16px; --glass-saturation-compact: 1.35;   /* buttons, chips */
--glass-blur-panel: 30px;   --glass-saturation-panel: 1.7;      /* panels */
```
For our lavender look, swap the teal-tinted shadow colours for the seorak values above and keep the shape. The glass only shows if there is something behind it to blur (the mesh gradient and particles).

#### 5.2 The glass nav pill ("Method" on a blue sky, frontend_references/14)
Source: glendonC/1321 `src/styles/header.css` `.nav-link:hover` and `.cta-link`. The trick is a **radial white spot in the top-left** (a light reflection) over a diagonal white gradient, with a 1px white border, the glass shadow, and a strong backdrop blur and saturation.
```css
.nav-link { min-height: 32px; padding: 0 11px; border: 1px solid transparent; border-radius: 11px;
  font-size: .84rem; letter-spacing: .01em; transition: background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease; }
.nav-link:hover, .nav-link[aria-current="page"] {
  border-color: rgba(255,255,255,.5);
  background: radial-gradient(circle at 22% 8%, rgba(255,255,255,.72), transparent 30%),
              linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.1));
  color: rgba(255,255,255,.96);
  box-shadow: inset 0 1px 1px rgba(255,255,255,.72), inset 0 -1px 2px rgba(23,59,58,.08), 0 18px 55px rgba(26,70,66,.12);
  backdrop-filter: blur(22px) saturate(1.55); -webkit-backdrop-filter: blur(22px) saturate(1.55); }

/* stronger CTA pill */
.cta-link { min-height: 38px; padding: 0 16px; border: 1px solid rgba(255,255,255,.7); border-radius: 11px;
  background: radial-gradient(circle at 22% 0%, rgba(255,255,255,.95), transparent 32%),
              linear-gradient(135deg, rgba(255,255,255,.74), rgba(255,255,255,.34));
  box-shadow: inset 0 1px 1px rgba(255,255,255,.86), inset 0 -1px 2px rgba(25,55,54,.1), 0 14px 38px rgba(16,57,61,.16);
  backdrop-filter: blur(28px) saturate(1.7) brightness(1.05); }
/* hover: fade in a brighter ::before (gradients cannot be transitioned), lift 1px, saturate(1.9) brightness(1.12) */
```
It only looks like liquid glass over a coloured, blurry background (1321 uses a sky photo or WebGL atmosphere). For us that background is the lavender mesh plus the particle body.

#### 5.3 Dark glass panels over a 3D scene (glendonchin.com, frontend_references/11, 15)
Source: the live CSS of https://glendonchin.com, read 2026-11-28. These panels are simpler than the 1321 ones: a dark navy fill at about 48% alpha, a 1px inner white edge drawn with `inset 0 0 0 1px`, a deep drop shadow, and blur(18px) saturate(150%). The site is built with three.js, using `InstancedMesh` and `PointsMaterial` for the particle animals. Its font is Aspekta (a variable font, 100-900).
```css
--glass: #0d101c7a;  --glass-hover: #121626a3;  --glass-edge: #ffffff29;
--glass-active: #ffffff29; --glass-active-edge: #ffffff52;
--ink: #f3f5fb; --ink-dim: #f3f5fbb8; --ink-faint: #f3f5fb7a;
--radius: 10px; --control: 36px; --ease: cubic-bezier(.22,1,.36,1);
.panel { border-radius: var(--radius); background: var(--glass);
  box-shadow: inset 0 0 0 1px var(--glass-edge), 0 20px 50px #00000040;
  backdrop-filter: blur(18px) saturate(150%); -webkit-backdrop-filter: blur(18px) saturate(150%); }
.showcase { /* the project card */ background: var(--glass);
  box-shadow: inset 0 0 0 1px var(--glass-edge), 0 24px 60px #0000004d;
  backdrop-filter: blur(22px) saturate(150%); transition: opacity .35s var(--ease); }
.segmented .is-active { background: var(--glass-active); box-shadow: inset 0 0 0 1px var(--glass-active-edge); }
```
Use this dark glass for the side panel and info cards that sit on top of the 3D body in live doctor mode. Use the light glass (5, 5.1, 5.2) for buttons and chips on the lavender pages.

Nav: a 48px square mark + a 48px pill (padding 5px 7px, radius 13px) + a 48px menu, all glass (seorak `navMark`, `navPill`).

### 6. Shape and space
- Radii: buttons and cards 14px, small controls 10px, chips pill (999px).
- Spacing: 4, 8, 12, 18, 28, 34 (seorak); page padding 56px desktop, 20px mobile.
- Hairlines over shadows for tables; glass only for floating things.

### 7. Motion
- Default ease `cubic-bezier(.25,.1,.25,1)` (seorak); entrances `cubic-bezier(.22,1,.36,1)` (1321, siterra, isogon).
- Durations 140 / 220 / 320 ms; camera moves 900-1800 ms.
- Enter: fade up 4-6px; press scales to .97 (many-minions, mercature, albedian).
- Words follow the frame by 120 ms with 20 ms per line (albedian) for board text.
- Respect prefers-reduced-motion.

### 8. 3D and the particle body
- Body in three.js from human-atlas meshes, drawn as points (frontend_references/03, 11, 12): sample mesh vertices into a `BufferGeometry` of points, small dark dots on the light field, depth fade.
- Marked structures switch from points to a solid glowing mesh in the mark colour; the rest stays as faint particles. That contrast is the wow moment.
- seorak checks WebGL support and hides the canvas on screens under 820px; we do the same with a static SVG fallback.

### 9. Layout per mode (D-009)
- Live doctor mode: equipped room layout (frontend_references/01). Left: F13 diagram + marking tools. Right: particle body. Bottom bar: glass pills (Send to patient, style, stop).
- Agent progress: exulanica / verifier pattern (frontend_references/06, 07): step list with mono timings, checker rows with pass/withheld tags.
- Home exploration: seorak hero (frontend_references/12): big Figtree headline in plain words, particle body centre, question chips on the right ("Why did this happen?", "Simpler please") as glass buttons, the selected one live.
- Age styles: equipped board (frontend_references/02): same content as Sketch, Cartoon, Words.

### 10. Copy
Sentence case, calm, second person, short. Mono uppercase only for small labels. No medical jargon without its plain version beside it.

## B. Frontend (from bigberlin2/body-explained/docs/FRONTEND.md)

<!--
Status: current - changes when a phase, the look or the flow changes
Owner: frontend lane (Philipp). Decided with Philipp on 2026-11-28.
-->

The whole frontend in one place: the idea, the one stage and its phases, the look in detail, every reference, the 3D plan, the build steps, and the brief for firstmate (section 11).

### The flow and the rules now (D-031, D-033 to D-037)

Decided by Philipp on 2026-11-28 (evening). This is the current word; where a section below says something else, this wins.

**Flow**

| # | Screen | What is there |
|---|---|---|
| 1 | Menu | The solid body; drop an MRI anywhere, or open one of the last runs (`Knee`, `Lower back`). A dropped scan loads here for as long as the read runs: the body dissolves into its cloud of points and builds up again, its outline and the camera as they are; a thin band of its points shows a little stronger as a sweep goes up and down through it, and so do the points where the scan is of (the knee for `.npy`/`.pck`, the lumbar spine otherwise). Nothing else is drawn in the scene: no plane, no pictures of the scan (captain, 2026-11-29). At the foot of the page stands one big line that says in plain words what the read is doing, each line fading in where the last fades out, over a hairline that fills with them: `Reading your MRI`, `Finding the knee`, `Looking at the ACL` (for a spine `Finding the lower back`, `Measuring the discs`), in the upload route's own order and by time because the route does not tell them, the last one standing until the answer is back; then `Building the 3D view` and `Almost ready` while the body builds up. Every line stands 1.3 s at least. No line names a count; then a knee goes to the profile and a lumbar scan to the spine visit. A failed read says `Couldn't read this scan` on that line with `Try again` and `Back`; a full server says `Too many scans right now, try again in a minute`. Reduced motion: the message and the newest line, standing still. A last run goes straight to the profile (captain, 2026-11-29) |
| 2 | Profile | Side panels tilted towards the body (D-035): Patient (name, age, sport) and Problems (two short rows) on the left, the MRI card on the right. What the visit is about stands in the title only. The body is see-through with the knee solid. For a dropped scan the profile opens with the read already done: its slices, one row per structure the reader returned (name, its verdict, its score), and what it flagged lit on the body; no line under the rows says who read it (captain, 2026-11-29, D-031). A last run's report is there at once |
| 3 | Live visit (D-033) | No 2D step (D-030). The microphone and the live transcription start by themselves; what is said is quiet text under the voice line. `Show the problem` plays the problem animation, then `Replay` or `Next: treatment`. The treatment animation plays (tunnels, graft, screw, button, from the treatment script, D-029), then `Replay` or `Finish visit`. The model picks among the ready animations from what the doctor says, as they say it |
| 4 | Visit code | The code the doctor hands to the patient |
| 5 | Take-home (D-034) | One screen. Left: the knee inside the see-through person, animating. Right: a tilted, pen-drawn slide deck that replays the visit, the problem then the treatment, as one presentation counting its own slides (ten at most); a question asked is a presentation of its own and turns the page; `All slides` overview. An ask box makes new slides from the visit's own data |

**Polish of the live visit (D-040)** (Philipp, 2026-11-29; this wins over row 3 above and the "Not there" list where they differ):

- **One knee.** The same model, colours and see-through level in every step, from the profile to the take-home. Today the see-through leg and the bare knee alternate between steps; that stops. Proposed look, to confirm on screen: the detailed knee (white bones, coloured ligaments, the torn one red) inside the faint outline of the leg.
- **One way in.** From the whole body the camera flies to the knee and the leg fades to its outline, in one move.
- **Movement you can see.** For a leg movement the camera stands far enough back to show thigh and shin, and the angle does not switch while it moves.
- **One slider.** It moves through the steps of the part, forwards and backwards. No `Next step`, no `Replay`. The doctor's words still move it on.
- **Treatment at once.** The treatment plays as soon as the treatment part opens.
- **The doctor's panel**, on the right: pull the knee apart, hide or show groups of structures, while the animation is paused or playing.
- **Buttons:** one solid button per part, `Next: treatment` and then `Finish visit`.
- Open: pulling the knee apart as a step of the walk itself, or only in the panel. For now only in the panel.
- Until this is done, no other case is merged (the spine voice flow waits on its branch).

**Not there** (each was there once): the 2D drawing step; Listen, Play and timer buttons; the card of layer switches; the pull-apart slider; the treatment panel; in the take-home the dashboard, the tabs, the transcript page and the chat.

**Rules for every screen** (D-035): Lilac air; one glass card style; side panels tilted towards the middle; sentence case; one solid button per step; no disclaimer, hint, sample or warning text (D-031); the external genitals are left out of the body.

**Branches** (D-036): `philipp_ui` is the source of truth for the UI. A merge into `main` keeps the UI of `philipp_ui` and takes only the backend from `main`.

**How far it is built** (on `philipp_ui`, 2026-11-28 late evening, read from the code, not all seen on screen): 1 and 2 are built. 3: the three buttons and the two parts are there; the old buttons, the switches card and the slider are gone. 4 is built. 5: a deck beside the knee and an ask box are there; `All slides`, the ten-slide limit and the replay of the recorded visit in the deck are not. The visit is recorded with its moments (`web/src/stage/recording.ts`); playing it back is not wired into the stage yet.

### The library of explanations (D-037)

Decided by Philipp on 2026-11-28 (late evening). Problems and treatments are not pages or cases to pick: they are entries in one library, and every entry plays on the same stage with the same controls.

| Part of an entry | What it is |
|---|---|
| `region` | The region of the body it explains, as the patient's case names it (`knee`) |
| `words`, `parts` | What points to it: words in the doctor's talk, and structures whose finding names it |
| `owner` | The lane that keeps its animations |
| `problem` | A player that hands back the problem's steps (a D-029 script) and how each is shown |
| `treatment` | The same for the treatment the doctor named, or the entry's own |

How the live visit uses it: the whole see-through person while the doctor greets; the camera moves in when the talk reaches the region; the entry is the one the patient's findings and the doctor's words point to most (a finding counts twice). `Show the problem` walks its problem through, a step at a time: a step moves on when the doctor's words meet the next one, or on a quiet `Next step`. `Next: treatment` does the same for the treatment. A step is shown in the stage's knee (the camera on its parts, its shapes drawn in, its movement played) or in the knee drag, with a slider and play under it to move slowly through the pull. Click a part to make it current or hide it; `Show all` brings back what is hidden.

| # | Entry | Problem | Treatment | Owner |
|---|---|---|---|---|
| 1 | ACL tear (built) | Vitor's chapters: what the ACL does, how it happened, why the knee gives way; the knee drag torn | Reconstruction only for now: tunnels, graft, screw, button; the knee drag held | Vitor (scripts), Philipp (stage) |
| 2 | Tibial shaft fracture (planned) | | Intramedullary nail and locking screws | Artem |
| 3 | Spine (planned) | | | Amina, Vitor |

To add an entry: write it in `web/src/stage/library.ts` with its region, words, parts and two players; the players may use the treatment scripts' format (`server/treatments/`, D-029). The take-home replaying an entry the same way is not built yet.

### Live flow now (D-030)

Decided by Philipp on 2026-11-28. This overrides sections 3.2, 3.2a (the 2D geometry), 3.2b and 3.2c below where they differ. One 3D knee stays on screen; there is no 2D drawing step.

The doctor does three things: **click** (what the talk is about), **talk** (the sentence is pinned to that part, D-025), **drag** (show what happens).

| # | Step | Doctor does | Patient sees |
|---|---|---|---|
| 0 | How it happened (D-032, required) | Says out loud how it happened, or the patient does. The transcript picks the trigger (turning, landing, contact); there is no picker and no button | The knee plays the injury movement and the ACL ends marked torn; the sentence for that trigger is pinned to the ACL |
| 1 | The problem | Opens the visit: patient data, the MRI and its AI pre-read (D-027) | Their data and scan beside a healthy 3D knee |
| 2 | What is broken | Clicks the ACL and says what is wrong | The ACL turns red with the tear; the sentence is pinned to it |
| 3 | What no longer works | Drags the shin: Healthy, then Torn | Healthy: the ligament pulls tight, the shin stops. Torn: the shin slides forward and twists |
| 4 | The fix | Picks the treatment (D-029); drags again | The new ligament with its fixation; the shin holds again |
| 5 | Home | Presses Next | The same knee to explore: tap a part for the doctor's sentences in their language, replay the drags, ask more, see the whole visit |

- Built: the drag (`web/src/body3d/kneeDrag/`, prototype branch `philipp_knee_drag`, carried to main by the 3D lane) and the treatment steps (branch `treatment-stage`, D-029).
- Rules: no numbers; hand-written motion, never "AI-simulated" (D-028). No label on screen says it is an illustration (D-031): the docs and whoever presents say so.
- Dropped: the 2D marking stage, pen strokes, the `Show in 3D` handoff. The F13 drawing may stay as a take-home extra.
- Open: an orthopaedist checks the three drags and the treatment steps (Q-018).

#### Two parts: Problem, then Treatment (Philipp, 2026-11-28)
The live visit is split into two clearly separate parts on the same stage, built on Vitor's branch `treatment-stage` (the treatment panel and the tunnels, graft, screw and button in the 3D knee), with the 2D step removed.

- **Part 1, the problem.** Starts by itself when the live visit starts: the microphone and the live transcript run in real time, and the doctor only talks, clicks and drags. It covers steps 1 to 3 above (the problem, what is broken, what no longer works). Nothing about treatment is on screen yet.
- **One button: `Next: treatment`.** The only thing the doctor presses. No other step buttons. The visit also follows the doctor's own words between the two parts: it opens the treatment when they turn to the operation and comes back to the problem when they return to it (the `topic` and `treatment` of `POST /api/live/prompt`, docs/CONTRACTS.md; Vitor, 2026-11-29). Coming back, by voice or by `Back to the problem`, shows the problem again from its first step. A small mic in the doctor's panel, with nothing written beside it, turns this following off for a presenter who wants only the buttons and the slider to move the stage (captain, 2026-11-29). The voice line across the foot is there only while the microphone listens and this mic is on; otherwise it fades out and keeps its room. The sentence under it is words only: a source is never a link inside it, sources stand in the take-home's `Sources` row (captain, 2026-11-29).
- **Part 2, the treatment.** The stage changes visibly (its own heading and treatment panel): the doctor picks the treatment, the steps play in the 3D knee as they talk, and the same drag shows the knee holding again. Then `Finish visit` leads to the take-home.
- Removed from the flow: `MarkPhase`, `SketchBoard` and the `Mark the drawing` phase, with their buttons (`Show in 3D`, `Stay in 2D`, `Clear drawing`, `Back to drawing`).

### Redirect (2026-11-28, Philipp): what is built now

This section overrides the rest of the file where the two differ (D-021). The walkthrough and sections 3, 6.3-6.6, 7a and 8 below describe the earlier plan and are kept for reference until they are rewritten.

1. **Open Innovation track (D-021).** No live F13 call on the stage. The 3D comes from the atlas models in `frontend/public/anatomy`: the whole body (BodyParts3D) and the detailed knee (SPL Knee Atlas, 48 named structures with ligaments, menisci and cartilage). Every name on screen comes from their manifests.
2. **Flow, one stage, one URL:** menu (drop an MRI and it loads, or a last run) → **Profile** (the read in its MRI card) → **Live visit** (how it happened, the problem, the treatment; D-030, D-032) → **Open your visit** (the visit code) → **Take-home** (one screen, D-034).
   - **Home (the menu):** the first screen is the wordmark, one line on the left (the README's "Doctors explain once. Patients see through."), the body in the middle in its own light (a glow behind it, a beam from above, rings on the floor: all drawn in the field from the palette tokens, the 3D canvas untouched) and the `New visit` menu on the right. No other words (decided by Philipp). While the `Case` row is focused a ring marks the case's region on the body (the left knee). On home the body turns but does not zoom, and its column is sized from the stage's height, so it never runs under the line or the menu (decided by Philipp; on the other phases it zooms as before). On load the two sentences arrive one after the other and the menu last; coming back from a visit they are simply there. Styles in `web/src/stage/Home.module.css`.
   - **Body:** particles assemble, then hand over to the solid atlas body and stay as a faint shimmer on its outline and a drifting dust in the field. The overview is calm: the skeleton inside the particle silhouette, facing front with a slight sway, no organs (the other systems can be switched on in the report). The body is on every phase and can always be turned (drag), zoomed (scroll or pinch), hovered and tapped for a structure's name.
   - **Profile:** the patient's intake data for the visit only: name, age, presenting problems, basic facts, the reason for the visit. No "understood" scores, question counts or progress bars. All of it is sample data, marked in the data and the code and not on screen (D-031). Under the problems, the patient's MRI: a sample left-knee scan (CC BY 4.0, README) as a small slice viewer, scrubbed by hover, drag, arrow keys or the thumbnails. `I have my MRI report` sends its slices and sample report to `POST /api/mri`; the knee opens with what the report names in red (the ACL). Without a Gemini key, or without the server, the report's own words are read and nothing on the card says so (D-031).
   - **Live visit:** starting it flies the camera to the case's region at once (the left knee) and the knee pack takes the body's place. The doctor talks (microphone, or the sample visit as fallback); the transcript runs as a chat at the bottom left. What the doctor calls torn or damaged turns red; with something marked, only the marked structures and the bones around them stay on screen, the camera frames the mark, and its label stands beside it on a thin line. The doctor can also mark by hand: `Mark damaged` (red) or `Mark important` (yellow), then a tap on a structure; `Clear` takes the marks away. Transcript marks and hand marks are one list and both go into the report. Groups of the knee (bone, ligament, muscle...) can be shown and hidden.
   - **Open your visit** (captain, 2026-11-28; the idea of the patient page `web/src/patient/`): `Finish visit` ends the visit and the doctor's side shows the visit's six-digit code on a glass sheet beside the whole body (`Hand over to <name>`). The sheet then becomes the patient's: `Open your visit`, a box for the code and `Open`. A wrong code says so in one quiet line and opens nothing. The demo uses the fixed code 481729, already in the box and labelled `Sample code`: the stage has no phone number to text a real one to (`POST /api/verify/start` needs one, CONTRACTS.md "Phone code"). The check is one function (`codeOpens`, `web/src/stage/visit.ts`).
   - **Take-home** (captain, 2026-11-28; D-034): one screen, `web/src/stage/ReportPhase.tsx`. On the left the knee, its joint clear (bones, cartilage, menisci, ligaments), inside the see-through person: zoomed out, the whole body is there with the knee in it, as in the live visit (captain, 2026-11-28). On the right one deck of slides turned towards the knee by the shared HUD tilt (`--hud-tilt`, `styles/hud.css`), under it one ask box, at the foot three one-line boxes. No tabs, no second page, no transcript, no chat, and no helper, source or sample line anywhere (D-031).
     - **The deck is the visit again:** first the problem (the visit's first three topics: the summary's restatement, or the doctor's own sentences when there is no summary), then the treatment (the steps of the treatment script from `GET /api/treatments`, D-029: the first, which says why, and the ones that put something into the knee), then whatever was asked. The treatment is the one the doctor chose in the visit; only the sample visit, whose doctor shows the reconstruction (`sample.ts`), has one without a choice, and a real visit that named none gets no treatment slides (D-028). `web/src/stage/Stage.tsx` builds the deck, `board.ts` the explanations.
     - A **slide** (`EpicDeck.tsx`, `EpicDeck.module.css`, timings in `epic.ts`) is drawn on one sheet of dotted paper, nothing under it. It is drawn by itself in a handwriting font (no pen is shown): the question or the name of the part, a headline, the boxes of the explanation joined by arrows, one more box per slide, and the whiteboard sketch its box is about (`whiteboard.ts`: the healthy or torn ACL, the menisci, the tunnels, the graft, its fixing, the way back to sport), wiped in from the top; a box about none of them has no picture (captain, 2026-11-29). One clock per slide drives every stroke, so `Next` is offered only when the slide is finished; a click on the paper or the right arrow finishes the drawing first. Inside a presentation nothing is animated and the paper never moves: `Next` and `Back` swap what is on it at once, and the new slide is drawn. Only a question that is asked turns the page (the paper eases out to the left, the next comes in from the right, 350 ms), and the answer is drawn on the paper that came. A slide gone back to is there finished. On the last slide the button is `Ask a question` and goes to the ask box.
     - **Presentations** (captain, 2026-11-28; `presentationsOf`, `board.ts`): the visit with its treatment is one presentation, every question one of its own, and each counts its own slides in the paper's corner (`1 / 10`, `1 / 3`). There are no dots. A slide is one box; ten slides a presentation is the only limit, and no sentence is left out for it: past ten, the two neighbouring boxes of one sheet with the least to say share a slide, are drawn one after the other in full, and the knee follows each. An answer is three slides at most (`capBoard`: the last slide takes the rest of the sentences). The deck keeps the three newest questions (`capDeck`).
     - **`All slides`** (the grid in the paper's corner, or `Esc`): the knee fades, the paper draws back and every presentation is a row under its dark label (`Your visit`, `You asked: …`), its slides small and finished and numbered from 1. They lie on a canvas under the top bar, five slides to a row, moved like a board (captain, 2026-11-29): a drag or two fingers pan it, a pinch, ctrl with the wheel, `+`/`-` or the small zoom pill on the lower right zoom round the pointer (20 % to 250 %), `0` or the pill's last button shows all of it again, and the arrows pan. It opens with everything in view when that is still readable, else as wide as the window from the top; it cannot be pushed further than an edge of the slides to the window's middle. A drag never opens a slide, and the knee behind takes no pointer or wheel meanwhile. The slide that is up wears a violet edge; a slide under the pointer catches the shared light, lifts 3 px and turns its edge and number violet. Under a presentation's row stand the pages it was checked against (D-023) in one row that never breaks (`SourceChips.tsx`): the quiet word `Sources`; a small chip for each of the first two pages with the site's own icon, fetched from the site itself with a neutral globe when it gives none, and its publisher's name, each opening in a new tab; a `+N` chip for the rest, which opens a small list of all of them (icon and name, each a link; a press outside or `Esc` closes it); then one quiet `via Tavily` mark with Tavily's icon, because the summary's and an answer's `sources` are Tavily's search results. The summary's `sources` for the visit, an answer's own for a question, all five the routes give, a stand-in list never. The same chips stand at the foot of the slide itself, on a slide whose words the model wrote with those pages before it (an answer, or the visit's summary), once the slide is drawn; a step of the treatment script has its own claims and carries none of them (captain, 2026-11-29; before that day the pages stood in the overview only). A slide taken opens the deck at it; the top bar's way back reads `Back to slide N` there and returns to the slide that is up, as `Esc` does.
     - **The knee does the explaining** (`kneeAction.ts`, `tell` in `Stage.tsx`; captain, 2026-11-29: it moves only where the movement is the explanation, and stands still everywhere else). For each box:
       1. **What stands:** what the box is about and the inside of the joint round it (`KNEE_CORE`: the two bones, their cartilage, the menisci, the two cruciate ligaments). The kneecap, the other bones, the bands on the sides, muscles, vessels and the rest are gone, not faded to a trace. What the operation has taken away stays away. A structure a slide names outside the joint, such as the tendons a graft is taken from, stands with it.
       2. **The look:** the bones are glass on every slide, the first ones and the operation's alike (`setCalm`, `stageScene.ts`), and what the box is about is lit in the colour of a part pointed at, a damaged structure keeping its red. A highlight holds steady and does not breathe. Nothing is written on the knee: no name, no dot, no line.
       3. **One calm move of the camera** (1.2 s, eased) when the slide comes up, to the side that shows it, and then it stays: a structure inside the joint from the front, the menisci alone from above, a step that puts something into the knee and the shin sliding from the outer side. The knee is never taken apart.
       4. **A slide animates one thing or nothing.** Three kinds move, because the movement is what they say: the shin sliding forward under the thigh with no ACL to hold it ("slides forward", "gives way", "unstable"; the shin bone is lit there so the sliding can be seen, and a sentence that says what *keeps* the shin from sliding stands still); what a step of the operation puts into the knee going in, one shape after the other (the tunnels, the graft, the button and the screw); and the thigh bone coming off the menisci when a slide is about them alone and it still lies over them. Every other slide is a still knee. A step the script bends the knee for is still too.
       5. **The slider under the knee** (`KneeScrub.tsx`, `setScrub` in `stageScene.ts`) is there only on a slide that animates, and runs over that slide's animation and nothing else: left is its start, right its end. It plays once when the camera has arrived and stays at its end; after that it is the patient's, by hand or with its play button. With reduced motion the end is simply there.
       "Torn" shows the damaged structure as it is, "healthy" as a healthy one looks (D-028).
     - **Read aloud** (captain, 2026-11-28; `narration.ts`, `useNarration.ts`): the voice says the slide's own sentences through `POST /api/speak` while the slide is drawn; when it has finished the slide stays up. Nothing turns a slide by itself (captain, 2026-11-29): only `Next`/`Back`, the arrow keys, a swipe or a click on a slide. The audio of a slide is fetched once and read again from that when the slide comes back. The voice line of the visit runs along the foot, behind the ask box, while the voice speaks. A small speaker icon in the paper's corner, with no word, switches the voice off and on; When the route cannot read (no key, an error) the slides are silent, nothing is said about it and the icon is not there. A presentation that answers a question asked out loud has its own spoken reply (`useTakeHomeVoice.ts`) and is not read a second time.
     - **The body round the knee:** the joint is shown clear inside the see-through person (`isolate(ids, fadeOthers, withBody)`, `stageScene.ts`). While the camera is in on the joint the body's soft layers step back to a hint and the skeleton stays, so nothing lies over what the slide shows; drawn back, the whole person is there.
     - **The patient's own controls on a slide** (captain, 2026-11-28): the knee can always be turned and zoomed; a tap on a structure names it over the knee, with `Hide` to take it out of the picture and `Show all` to bring everything back (the live visit's own card). The next slide brings everything back by itself. The slider under the knee belongs to the slide's animation (above); a still slide has none.
     - **The ask box** (`AskPalette.tsx`, ref 21): one line at rest, `Ask your own question`. With the keyboard in it, it opens upwards over the scene: three numbered offers and the keys that work. A tap on a structure writes `What is the <part>?` into the box; the patient sends it. Every question, offers included, goes to `POST /api/live/answer` (its `board.steps`, or its sentences split, one a box), with the sources the server found (D-042). While it is on its way its own slide is up: the question as its title, `Drawing your answer…` and three empty boxes under a passing light (words only with reduced motion). A failed or slow answer is asked once more; then the slide says `Couldn't answer right now` with `Try again`. A ready explanation of the sample stands in only for one of the sample's own questions, word for word (`sample.ts`). An answer the visit cannot settle is drawn from the model's sentences too and ends on `Ask your doctor at your next visit`.
     - **On a phone held upright** (captain, 2026-11-29; a window up to 900 px wide and taller than wide, `TALL_STAGE` in `epic.ts`): the take-home is one screen that never scrolls, so the top bar stays where it is. From the top: the bar, the knee small in a band of its own (it can still be turned and tapped), the slide whole with `Back` and `Next`, the ask box. The slide is a tall sheet there (`SHEET_TALL`, 390 by 580 of its own pixels) drawn flat and as wide as the screen, so its words can be read: the same boxes under one another (the box that is up and the two before it), the sketch under them, the `Sources` row over the way on; where the row has no room for `via Tavily` it stands in the `+N` list. The sizes are set once on the stage (`Stage.module.css`: `--slide-w`, `--band`). When the on-screen keyboard comes up the stage stays pinned to what the screen shows and the ask box rides up over the slide with its offers (`useKeyboardRoom` in `ReportPhase.tsx`: `--full-h`, `--kb`, `--vvt` from the visual viewport); the keys' hints are left out on a touch screen. A phone on its side keeps the one-column page that scrolls, with the wide sheet. Checked in a headless browser at 390 by 844 and 430 by 932, the keyboard stood in for by a window 336 px shorter; not yet tried on a real phone (Q-025).
     - **Three boxes at the foot:** `What you have`, `What happens next`, `What to watch for`, the first line of each block of the visit's digest (`summary.ts`). Nothing is written for them.
     - Not in the take-home: the pull-apart view, the treatment panel, editing tools, copy or download.
3. **Dropped for now:** live translation and the language choice in the menu; the status rings; pasting a report of one's own (the MRI way in runs on the sample scan only).
4. **Buttons** say what they do on each phase, in sentence case: `Change patient`, `Start live visit`, `Back to profile`, `Next: treatment`, `Back to the problem`, `Finish visit`, `Hand over to <name>`, `Open`, `Back to visit`, `End visit`. One solid button per phase; controls are 36 px high, chips 26 px and outlined.
5. **Look:** colours stay in `web/src/styles/tokens.css` as custom properties, so a new palette drops in there; nothing sits at the bottom of the stage: the anatomy credits are in the README, not on the page (decided by Philipp).
6. **Where structures are found:** `web/src/body3d/findings.js` (plain rules over the doctor's words) decides what is marked; `POST /api/live/prompt` adds the doctor's short note and the plain-word facts when it answers; `POST /api/live/answer` answers questions (with the boxes of its slides) and `POST /api/live/summary` writes the summary of `Your visit`; both read the visit the stage sent under its own id. When either does not answer, the stage uses only the doctor's own sentences and labels that as a sample.

### 0. Walkthrough: the product, step by step

One stage, no page changes. Section numbers point to the detail below.

**Before the visit (Profile, 3.1)**
1. The doctor opens diaphana: an empty violet stage, a liquid-glass menu (ref 20): Patient · Lukas (sample), Case · Left knee, **Doctor speaks · English, Patient reads · Polski** (the transcript and translation languages are set here, at the start).
2. The body assembles: particles fly in, form a loose cloud, settle into a human (refs 17-19, 6.2).
3. Lukas's profile: title "Lukas · Left knee", profile cards right (sample), empty topic cards left, pill **Start live visit**.

**In the room (Live, 3.2)**
4. Start live visit: the profile cards slide away, the body stays, the **Clio-style audio ribbon** rises at the bottom (section 7).
5. The doctor just talks; the ribbon swells with the voice and the live transcript runs underneath (Clio bubbles, `/api/live/prompt`).
6. Topics fill in by themselves: "ACL tear · mentioned", "Meniscus", "Surgery or physio".
7. **2D first**: as the doctor explains, the F13 knee drawing appears on the stage next to the body (it draws itself line by line, section 8); the body stays as particles in the background.
8. **The doctor marks while explaining**: circles the ACL in red with the cursor, taps parts red or blue, all while talking ("this band here is partly torn"). Marks show only in 2D at this point.
9. **Then 3D**: the doctor presses `Show in 3D` (or the step finishes on its own after marking): the drawing slides aside, the body flies to the knee, the Human Atlas bones turn solid, the F13 knee model fades in between them, and the marked ACL glows red with the tear effect and the healthy ↔ torn slider (6.3, 6.5).
10. **Next**: `Finish visit` ends the visit on the same stage and shows the visit's six-digit code; the doctor hands over, and the patient opens the visit with the code (Redirect 2, "Open your visit").

**Patient canvas (Home, 3.3)**
11. The stage stays; the doctor's tools fade out and the ask box rises.
12. His knee exactly as the doctor left it: the red ACL glows, topics "not opened" left. `YOUR VISIT` opens the take-home summary (*what you have, what happens next, what to watch for*) and the full transcript as time sections with mini drawings, each tappable to fly to its part (3.3; as built: Redirect 2, "Take-home").

**His open questions (Ask, 3.4)**
13. The ask box floats at the bottom with suggestions ([1] What is the ACL? [2] Will it heal by itself? [3] How long until I can run again?); he types or talks (same ribbon).
14. "What is the kneecap?": the camera flies onto the atlas kneecap, a glass caption answers beside it, breadcrumb `Body › Knee › Kneecap`.
15. Deeper or back out: "How did this happen?" moves to the ACL (a new F13 picture if needed); "Simpler please" marks the topic unclear; a breadcrumb tap flies back out.
16. What the visit cannot settle ("Do I need surgery?") ends with "Ask your doctor at the next visit" and is saved.
17. "Got it" flips a topic to understood; its ring on the knee turns green.

**Next visit (Profile again)**
18. The doctor opens Lukas's profile: coloured knee rings, Understood 3 / 5, 6 questions, Still unclear: Surgery. They know what to talk about.

**Second way in (D-017):** at step 3 Lukas presses "I have my MRI report", pastes the text, and the flow runs from step 7.

**Stage demo** (D-019): a partial ACL tear, front view; a teammate plays the doctor and speaks a rehearsed English script into a real mic; the patient side reads Polish; the sample transcript is the fallback button.

### 0a. Core idea: pinned sentences (D-025)

**Nothing the doctor says gets lost: every sentence is pinned to the part of the body it was about.**

- **In the room, 2D**: the doctor talks and marks at the same time. Each finished transcript sentence is anchored to the parts the doctor marked or tapped from 1 s before the sentence started to 3 s after it ended, plus the parts the sentence names (`findingsFromText`, `web/src/body3d/findings.js`).
- **Speech suggests, marking decides**: parts named in speech pulse faintly with a dashed outline; a tap or circle confirms them as solid red. Only confirmed marks are red in 3D; suggestions stay faint.
- **3D ("Show in 3D")**: every marked part carries its sentences as a small glass label (doctor, `0:42`); a `Replay` pill walks part by part through the explanation in the order it was given.
- **At home**: tapping a part opens "What your doctor said about this" (its pinned sentences, translated), then `Ask more`. The take-home summary and the transcript timeline are built from the same anchors.
- **Data**: the frontend keeps `segments: [{ t, text, partIds }]` (partIds = F13 `data-part` names) and sends them to `/api/live/prompt` (CONTRACTS.md); marks go to the 3D view by id.

### 1. The idea in one paragraph

Focus (D-017): the knee MRI result talk at the orthopaedist or sports doctor. Knee only (ACL tear, meniscus). A patient hears "partial ACL tear" once and goes home with questions. diaphana is **one continuous 3D stage**: a particle human stands in the middle; when the doctor talks, the body flies to the knee, the F13 drawing of exactly this problem appears, the doctor circles what is torn and it glows in 3D. At home the patient opens the same stage and keeps asking: each question flies the camera to the part it is about and answers right there. What stays unclear flows back to the doctor's view. Doctors explain once; patients see through.

### 2. One stage, no pages, no links

One URL, one stage. The phases flow into each other like a pipeline: the body, the cards and the camera carry over and transition in place. No route changes, no new tabs, no slides or carousels (ref 22). No links: `Finish visit` moves on to the visit code and the take-home on the same stage (3.3). Texting the code to the patient's phone comes later.

```
 Profile ──"Start visit"──▶ Live ──"Next"──▶ Home ──▶ Ask ⟲ (zoom in / out)
    ▲                                                                   │
    └──────────────── still-unclear questions flow back ────────────────┘
```

| Phase | Who | What is on the stage |
|---|---|---|
| Profile (start) | Doctor; or patient via the MRI report | Name + case, particle body with rings, topic cards left, stat cards right |
| Live | Doctor drives, patient watches | Audio ribbon + transcript, topic cards fill, zoom to knee, F13 drawing, red circle, NEXT |
| Home | Patient, after Next | Same stage with the doctor's marks, ask box |
| Ask | Patient | Camera flies to the asked part, answer caption in place, breadcrumb back out |

Two ways in (D-017): the doctor's live visit, or "I have my MRI report" in the Profile phase (pasted text) which runs the same flow with `source: "report"` (CONTRACTS.md).

### 3. Each phase in detail

#### 3.1 Profile (refs 16, 03, 20)
- **Top**: left a dark pill `PREV ■`, a pale pill `NEXT →` (arrow in a white chip); right a white pill `CLOSE ■`. Centre title in Figtree 300-400: "Lukas" in white + " · Left knee" in white 60 %. A small mono label "SAMPLE PATIENT".
- **Centre**: the particle human (section 6) with **rings** around the knee, one per topic, coloured by status: green understood, amber unclear, white not opened. Rings are bands of brighter particles around the limb (as on ref 16's joints), slowly rotating.
- **Left column**, heading "Left knee" then topic cards (dark violet glass): title (ACL tear / Meniscus / Surgery or physio / Recovery), status line with a dot (● Understood, ▲ Unclear, ○ Not opened), right-aligned "n / m", a footer line ("Asked 2 questions"), and a segmented progress bar (white segments, amber for unclear). The not-opened card uses a dashed border (ref 16 "Branching Recursion").
- **Right column**: big-number cards: "Understood 3 / 5" with segmented bar, "Questions 6", "Still unclear" listing the topic + an outlined `Explain` button, "Profile" (age, height, sport: sample).
- **Bottom centre**: a white pill `Start live visit ●`; next to it a quiet glass pill `I have my MRI report`.
- **First visit**: before any data, the liquid-glass menu (ref 20) floats right: header "New visit" with no step count, rows with icon + label + value: Patient · Lukas (sample), Case · Left knee, **Doctor speaks · English**, **Patient reads · Polski**, `Try the demo instead ›`; the focused row is a solid white pill. The two languages are set here, at the start: *Doctor speaks* sets speech-to-text (`en-US`) and the `language` of `/api/live/prompt`; *Patient reads* sets `/api/live/translate` `to`, and the `language` of answers, summary and suggestions (D-019 demo: English → Polish). Both stay visible as small pills on the stage and can be changed any time.
- Numbers are SAMPLE until Home logs real events: marked so in the data, not on screen (D-031).

#### 3.2 Live (refs 01, 03, 06, Clio)
1. **Enter**: pressing Start live visit dissolves the Profile cards (fade + 6 px drop, staggered 40 ms), the body stays. The right column becomes the profile cards only; the left column becomes an empty "Topics" list.
2. **Listening**: a bottom bar rises: the **audio ribbon** (section 7) across the full width, under it the last 2-3 transcript bubbles, a pulsing live dot and a mono timer `00:42`. A glass pill `Stop`.
3. **Topics fill**: as the transcript mentions a structure, a topic card slides into the left list (fade up 6 px, 220 ms) with status "Mentioned".
4. **2D first**: on the first knee mention the F13 drawing (normal knee, section 8) opens as a large white card left of the body and draws itself; the body stays as particles. Tabs on the card for other views when the backend returns them (front / side). Tapping a topic card re-opens its drawing.
5. **Mark while explaining**: the doctor draws freehand with the cursor (pen pill to arm it): stroke `#e23d2d`, 3 px, round caps, slight smoothing; on release the loop closes and every `data-part` whose box centre lies inside it is marked damaged (red fill). Tap a part = toggle red / blue / off. Undo pill. The transcript keeps running; the marks are 2D only at this point.
6. **Then 3D**: the pill `Show in 3D` (enabled once something is marked): the card slides to the left column, the body flies to the knee (6.3), the F13 knee model fades in between the Atlas bones, and every mark appears on its mesh with glow + tear effect + healthy ↔ torn slider (6.5). Marks changed afterwards in 2D update the 3D live.
7. **Next**: the pill `NEXT →` (pale, white arrow chip) ends the live part: the ribbon sinks, the marking tools fade, and the stage carries on into the hand-over (3.3) with everything in place. Later (not now): the code texted to the patient's phone.

#### 3.2a How a mark works (decided by Philipp: speech fills, the doctor can edit)
A mark = **which part** (geometry) + **what kind** (pen colour) + **what is wrong** (the doctor's words).
- **Which part**: a tap hits exactly one `g[data-part]`. A circle becomes a polygon; a part counts when at least 50 % of its sample points lie inside. If several parts count, the smallest with the most overlap wins and chips offer the others (`ACL ✓ · Femur · Medial meniscus`) to correct with one tap. Paint with `querySelectorAll` (femur is two groups).
- **What kind**: red pen = damaged, blue pen = important (D-019).
- **What is wrong**: right after marking a small glass note pops up beside the part, **prefilled with the sentence the doctor said** from 1 s before to 3 s after the mark (D-025), e.g. "This band here is partly torn". No action needed: it saves after 3 s. Tap it to edit or type. If nothing was said, the note offers chips the doctor picks: `torn` `partly torn` `inflamed` `worn` `normal` `+ own text`. The app never chooses the words.
- **Speech without a mark** only suggests (faint, dashed); "fine", "normal", "intact" suggest nothing (`findingsFromText`).
- **Mismatch** (the sentence names another part than the circle): no guessing; the chip row asks "Did you mean the ACL?".
- **Result** (kept in the visit, sent to the 3D view by id and to the backend with the segments):
  `{ id: "anterior_cruciate_ligament", partId: "anterior-cruciate-ligament", kind: "damaged" | "important", severity: "partial" | "complete" | null, note: "partly torn", said: [{ t: 42, text: "This band here is partly torn" }] }`
  `severity` drives the tear effect (6.5): partial = the gap goes halfway, complete = through, null = glow only. It comes from the note's words (Gemini in `/api/live/prompt`, or the chip), never invented.

#### 3.2b The four chapters of the live visit (D-028)
The middle of the visit follows the patient's questions. Each chapter keeps the doctor's sentences pinned to its parts (D-025) and is reachable again at home.

| # | Patient question | What the stage shows | Doctor's input |
|---|---|---|---|
| 0 | How did it happen? | Slow motion: foot planted, knee slightly bent, it buckles inward and twists; the ACL tightens, glows red, tears | One tap: `turning` · `landing` · `contact` · `not known` |
| 1 | What is broken? | 2D drawing marked while talking (3.2a), then 3D: the ACL glows with the tear | Marks and words |
| 2 | Why does my knee give way? | Healthy vs torn knee bending; on load the torn knee's shin slides forward and twists, the knee buckles. Slider healthy ↔ torn | `Show movement` |
| 3 | What happens next? | Reconstruction: the torn ACL fades, a tunnel appears in femur and tibia, the graft slides in, screws or a button fix it, the knee bends stable. Or physio: the thigh and hamstring muscles glow, with a simple timeline | Picks `physio` or `reconstruction` (graft type if known) |

How: the GLBs are fixed meshes with no joints, so three.js moves the lower leg (tibia, fibula, lower meniscus parts) as one group: a hinge rotation to bend, plus a small forward shift and inward twist when torn. The ACL is stretched between its two attachments, or shown as two frayed ends. Tunnels, graft and screws are simple shapes.
Rules: no label on screen (D-031 replaced the visible "Illustration, movement exaggerated"); no millimetres or degrees on screen; nothing about this patient the doctor did not say; an orthopaedist checks the animations before the demo.
Build order: chapters 1 and 2 fully, 3 as a simple version without movement, 0 if time is left. The 3D knee belongs to the 3D lane (request in LANES.md).

#### 3.2c The doctor's pen drives the chapters (D-028)
The 2D drawing is the doctor's notepad. They draw and talk as usual; each kind of stroke starts a chapter of 3.2b, so there are no buttons to press.

| Stroke on the 2D | Means | 3D shows |
|---|---|---|
| Circle or tap on a part | "this is broken" | Chapter 1: the part glows and tears (3.2a) |
| Arrow at the knee or lower leg | "this is how it moved" | Chapter 0: the injury movement in the arrow's direction (pointing inward = buckles, curved = twists), the ACL tears |
| Arrow forward on the tibia | "this is where it slides" | Chapter 2: healthy vs torn knee, the shin slides forward |
| Line through femur and tibia | "this is where we drill" | Chapter 3: tunnels, graft and screws appear |
| Dot on a bone end | "the screw goes here" | Chapter 3: the screw turns in |

Example:
```
"You turned with your foot planted..."  draws a curved arrow at the knee  -> 3D: slow-motion turn, the ACL tears
"...and this band tore here."           circles the ACL                   -> 3D: the ACL glows red, the tear
"That's why the shin slides forward."   arrow forward on the tibia        -> 3D: the knee bends, the shin slides
"We'd replace it, here and here."       line through femur and tibia      -> 3D: tunnels, new ligament, screws
```

- Detection: an arrow is a stroke with a head (start, end, direction); a line counts as "through" when it crosses two bone parts. A few hours on top of the circle and tap logic.
- The stroke only picks which animation runs; the 3D uses standard positions, never where the stroke was drawn, so nothing looks like a surgery planned to the millimetre.
- An unclear stroke gets chips: `Movement?` · `Surgery?` · `Just a mark`.
- The sketch stays: the patient takes home this drawing as "Your doctor's sketch" next to the 3D, each stroke with the sentence said with it (D-025).

#### 3.3 Open your visit, then the take-home (captain, 2026-11-28)
What is built is described in the Redirect at the top (2, "Open your visit" and "Take-home"); this section only names the order, so the two cannot drift apart.
1. `Finish visit`: the doctor's side shows the visit code (sample: 481729) beside the whole body.
2. `Hand over to <name>`: the same sheet asks the patient for the code; `Open` opens the take-home, a wrong code says so quietly.
3. The take-home, one screen: the knee on the left, the deck on the right (the problem, the treatment, then what is asked), the ask box under it, three one-line boxes at the foot.

#### 3.4 Ask (ref 21 for the box, ref 22 for the rule)
The ask box and the slides it fills are described in the Redirect (2, "Take-home"). Kept here because the code cites it:
- **Suggested questions for the knee** (questions patients really have; the answers come from the backend, never hardcoded):
  What is the ACL? / Where exactly is it torn? / What is the kneecap and what does it do? / How did this happen? / Was it something I did? / Will it heal by itself? / Do I need surgery? / What happens in surgery? / How long until I can walk, run, do sport again? / What can I do now, what should I avoid? / Will it hurt more later? / Can it happen again? / What does this word on my report mean? / What should I ask my doctor next time?

### 4. The look

**Field (refs 16-22)**: saturated violet, not the light lavender of the older DESIGN.md (this file wins for the knee demo). Base `#7b6fd8`, a lighter top `#9b90f0`, soft blurred blobs (radial gradients of `#a99cf5` and `#5e52c4`, 40-60 % alpha) drifting very slowly; a faint particle dust in the background.

**Type**: Figtree 300/400/500 (titles 300-400, big numbers 300 at 56-72 px), IBM Plex Mono 400/500 for small labels (uppercase, tracking .14em, 10-11 px). White text at 100 / 80 / 60 / 40 %.

**Liquid glass (ref 20, must-have)**: fill `rgba(255,255,255,.14)`, `backdrop-filter: blur(24px) saturate(140%)`, a 1 px light rim drawn with the mask-composite border trick (DESIGN.md 5, gradient white .9 → .3 → .9), inset top highlight `inset 0 1px 0 rgba(255,255,255,.5)`, drop shadow `0 20px 50px rgba(40,30,110,.25)`, radius 22 (cards) / 14 (rows) / 999 (pills). Selected row: solid white, text `#1b1838`.
**Data cards (refs 03, 16)**: darker violet glass `rgba(60,48,170,.55)`, 1 px inner edge `rgba(255,255,255,.12)`, radius 10, padding 18.
**Pills**: white solid `CLOSE ■` (text `#1b1838`, a 8 px square dot), dark `PREV` (`#1b1838`, white text), pale `NEXT` (`#c9d2ff`) with a white arrow chip. Height 44, mono 12 px uppercase.
**Marks** (D-019): damaged `#e23d2d`, important `#3b5bdb` (blue: F13 already draws the ligaments yellow), unclear status `#f5b82e` on cards and rings only (never on the drawing), understood `#3ddc97`. Only for marks and status, never chrome.
**Motion**: entrances `cubic-bezier(.22,1,.36,1)`, 220-320 ms; camera 900-1800 ms; press scale .97; respect `prefers-reduced-motion` (fades only, no camera flights).

#### 4a. Brand

The mark is the "one-line knee": one stroke that reads as a bent knee and as the letter d (picked by Philipp, 2026-11-28). It was drawn for this project; the word beside it is Figtree Medium turned into outlines. Colours are the palette's own: ink `#1a1638`, violet `#5b47d6`, lilac `#e4dcff`.

| File | What it is | Where it is used |
|---|---|---|
| `docs/brand/lockup-on-light.svg`, `lockup-on-dark.svg` | mark + the word "diaphana" | top of `README.md` (light and dark via `<picture>`); the light one is also `web/src/assets/diaphana-lockup.svg`, shown at the top left of the home screen (`web/src/stage/VisitMenu.tsx`) |
| `docs/brand/mark-on-light.svg`, `mark-on-dark.svg` | the bare mark, one colour | not used on the stage yet; for places too small for the word |
| `docs/brand/app-icon.svg` | the mark on its ink tile | `web/public/app-icon.svg`, with PNG renders `apple-touch-icon.png` (180) and `app-icon-512.png`, listed in `web/public/site.webmanifest` |
| `web/public/favicon.svg`, `favicon-32.png` | the favicon, drawn on its own 32-unit grid with a heavier stroke | `<link rel="icon">` in `web/index.html` |

The older `assets/diaphana.svg` is no longer shown anywhere.

### 5. References (frontend_references/, table in its README)

| Ref | Use it for |
|---|---|
| 16 | Profile phase layout |
| 17, 18, 19 | Particle assemble: empty → cloud with rings → formed |
| 20 | Liquid glass menu, pills |
| 21 | Ask box, suggestions, footer hints (not its slides) |
| 22 | The rule: one space, the stage changes in place |
| 03, 01 | Live layout: body centre, cards both sides |
| 11, 12 | Particle body look |
| 06, 07 | Agent progress (plan → draw → check → 3D) shown as a slim mono step list while F13 works |
| 13, 14, 15 | Glass details (DESIGN.md 5.1-5.3) |
| 02 | Level styles (kid / adult / senior), later |
| Clio repo | Live audio ribbon + transcript (section 7) |
| Human Atlas repo | The body and knee bones (section 6) |

### 6. 3D: Human Atlas + F13 together

#### 6.1 Who does what
Human Atlas (github.com/ashemag/human-atlas, notes/HUMAN_ATLAS.md; code MIT, anatomy CC BY 4.0: keep its ATTRIBUTION credit visible in a small mono footer) is the **space**: the whole body and the real knee bones (femur, tibia, fibula, patella, muscles). It has **no cruciate ligaments or menisci** (Q-011). F13 is the **explanation**: the drawing of exactly this injury, and the GLB built from it with one mesh per part (CONTRACTS.md "Pictures and 3D pipeline"). Neither replaces the other.

#### 6.2 Particle body and the assemble transition (refs 17-19, must-have)
- Ship a slim pack, not the ~33 MB model: a body point cloud (30-60k points sampled over the atlas surface, weighted by area) + the knee-region meshes only, cut out like `tools/extract_heart.py` does for the heart.
- `THREE.Points` with a ShaderMaterial: per point `start` (random in a tall column around the body, wider sideways), `target` (surface point), `delay` (0-0.6 s by height + noise). Progress `t` eases with `cubic-bezier(.22,1,.36,1)`, 1.4-2.0 s total. Frame 2 of the ref: the ring points reach their height first, scattered sideways, then everything settles.
- Points: 1.2-2 px, additive blending, white with a lilac tint, alpha by depth; a slow idle drift (simplex noise, ±0.003). Rings: denser, brighter bands in the status colour.
- The same shader runs **dissolve** (reverse) and **morph** (target = another shape).

#### 6.3 The zoom: peel the body down to what this knee needs (decided by Philipp)
Human Atlas shows only the parts that are needed and removes the rest, as an animation (its Systems panel, played as a story). About 3-4 s:
1. **Whole body** as particles.
2. **Clear away**: systems not needed for the knee (organs, vessels, nerves, head, upper body, the other leg) dissolve into particles that drift off, staggered by distance from the knee. The left leg stays.
3. **Zoom**: the camera flies to the left knee (1.2-1.6 s).
4. **Peel layers**: skin, then the thigh and calf muscles fade out one after another; the muscles and tendons that attach at the knee stay as faint ghosts (15 %).
5. **Bones solid**: femur, tibia, fibula, patella turn from points into solid meshes (soft bone white `#efe9e1`).
6. **F13 fills what the atlas lacks**: the F13 knee GLB (ACL, PCL, menisci, collateral ligaments, cartilage) fades in between the bones, scaled and placed from the atlas bones' bounding box; marked parts glow with the tear effect (6.5). If the fit looks wrong, cross-fade atlas knee -> F13 model.
- The reverse rebuilds the layers: the breadcrumb `Knee › Leg › Body` in Ask, and `Knee` -> `Leg` adds the muscles back first.
- Which atlas structures count as "needed" comes from a small list per case (knee: the four bones + muscles/tendons attaching at the knee), checked against `atlas.json` names, never guessed.

#### 6.4 Matching by name
A question about a structure the atlas has (kneecap, femur, a muscle) lights the atlas mesh; one it lacks (ACL, meniscus) lights the F13 part.
- F13 SVG uses `data-part="anterior-cruciate-ligament"`; the GLB node and manifest `name` are the same id slugged with underscores (`anterior_cruciate_ligament`: lowercase, every character outside a-z0-9 becomes `_`). Map with `partId.replaceAll("-", "_")`, and read display names from the manifest `label`; never hard-code names (Vitor's agents, 2026-11-28).
- That match only holds when the GLB is built from the **same** drawing the doctor marked: build it from the `svg` that `/api/live/prompt` returns (or the same normal-knee request), never from a differently worded request.
- The plain request "anterior view of the human knee joint, labelled" returns the same textbook diagram every time with: femur, tibia, fibula, patella, articular cartilage, lateral and medial meniscus, anterior and posterior cruciate ligament, lateral and medial collateral ligament. Atlas names for the bones are matched by label, not by id.

#### 6.5 Showing the damage in 3D (decided by Philipp: glow + tear effect)
No 3D model of the injury itself: F13 draws an injury freehand (13-18 s, no `data-part` groups), svg2mesh can only inflate what the SVG names, and Human Atlas has no ACL or menisci. So F13 always draws the **normal** knee (`/api/live/prompt` returns a normal-anatomy `f13Prompt`), and the problem travels as `marks` (`{ partId, kind, note }`). The frontend renders the damage on the named mesh:
- **Glow**: the marked mesh turns `#e23d2d` with an emissive pulse (1.2 s), the rest dims.
- **Tear**: a shader cuts a gap across the mesh at its middle (or where the note says, if the backend gives a position later); `partial` = the gap goes about halfway across the band; fibres fray out as particles drifting from the gap edges.
- **Healthy ↔ torn slider**: a glass slider under the knee opens and closes the gap (0 → 1), the demo moment.
- **Label**: the note ("partial tear", from the doctor's mark, never invented) as a glass label anchored on the mesh.
- Optional 2D extra: an F13 drawing of the injury as a picture in the patient's caption only, loaded in the background, never in 3D.

#### 6.6 What F13 can draw for the knee (measured by Vitor's agent, 82 calls)
- Exactly **two fast diagrams** with `data-part` groups; the wording only picks one, part names cannot be steered.
  - **Front (the demo, D-019)**: femur, tibia, fibula, patella, anterior-cruciate-ligament, posterior-cruciate-ligament, medial-collateral-ligament, lateral-collateral-ligament, medial-meniscus, lateral-meniscus, articular-cartilage.
  - **Side / section**: femur, tibia, patella, articular-cartilage, meniscus, joint-capsule, patellar-ligament, quadriceps-tendon, synovial-fluid, synovial-membrane. No ACL. Use it as a second tab only.
- Back view, menisci from above, or anything naming an injury come back as slow freehand drawings (10-20 s) without `data-part`: never ask for them on stage.
- `femur` is **two** `<g data-part="femur">` groups: paint marks with `querySelectorAll`, never `querySelector`.
- Labels are always English (`labelLanguage: "en"`); the text sits inside `<g data-label="<partId>">`, so swap or overlay our own translated text per part.

### 7. Live audio: the Clio reference

Clio (github.com/inin-zou/Clio, a Big Berlin Hack project; **no licence: re-implement, do not copy**). Read `frontend/app/page.tsx` `VoiceRibbon` (~470-497) and the live transcript in `HeroCall` (~605-645, `TranscriptBubbleView` 692-725), `frontend/app/globals.css` "Voice ribbons" (~734-753) and "Transcript (chat-bubble layout)" (~668-732).

- **Ribbons**: two thin lines (doctor, patient), one SVG `<path>` each, viewBox 1600×96, `preserveAspectRatio="none"`, a point every 6 px; y = sin(x·f + phase)·amp + sin(x·f·0.5)·amp·0.35. Doctor amp 12, f 0.012, phase 0; patient amp 9, f 0.018, phase π/2.
- **Strokes**: 1 px; doctor white .95, patient lilac `rgba(220,210,255,.85)`; `filter: drop-shadow(0 0 6px rgba(255,255,255,.35))`. Each ribbon 200 % wide, scrolling `translateX(0 → -50%)` (8 s; 11 s reverse), opacity pulse .85-1 over 4-5 s.
- **Ours is better**: amp follows the microphone (Web Audio `AnalyserNode`, RMS smoothed over ~120 ms, mapped to 4-22); silence falls back to Clio's slow drift. Only the speaking voice's ribbon swells.
- **Transcript**: bubbles under the ribbon; 9 px mono uppercase label (speaker + `m:ss`), 13 px body, line-height 1.55, radius 14 with the speaker-side corner 4; doctor bubbles light glass, patient bubbles faint; consecutive turns merged; a pulsing live dot (`#3ddc97`).

### 7a. Live translation (decided by Philipp: a step after Live)

The doctor speaks their language; the patient reads it live in theirs.
- **Pick**: at the start, in the visit menu (3.1): `Doctor speaks` and `Patient reads`; afterwards two small glass pills on the stage, `EN → PL` (list: German, English, Turkish, Arabic, Ukrainian, Russian, Polish). Demo (D-019): doctor speaks English, patient reads Polish.
- **Transcript**: each finished sentence goes to `POST /api/live/translate` (CONTRACTS.md); the bubble shows the **translation large** and the **original small and faint** underneath, so the doctor sees what the patient reads. A mono tag `MACHINE TRANSLATION`.
- **Correct**: the doctor taps a bubble to edit the translation; edited bubbles lose the tag.
- **Everywhere**: the F13 request carries `language` (labels in the patient's language), `/api/live/answer` gets the patient's `language`, captions and suggestions follow it.
- **Without the route**: the transcript shows the original only; nothing breaks.
- Later: read the translation aloud (Gradium, no owner yet).

### 8. F13 drawings on the stage

- Insert the SVG inline after sanitising (reuse `frontend/src/lib/sanitizeSvg.ts`); every `g[data-part]` is tappable, labels are `g[data-label]`.
- **Draw-in**: each path gets `stroke-dasharray = length`, `stroke-dashoffset` animates to 0, staggered by part (60 ms), 700 ms each; fills fade in after; labels fade in last.
- **Highlight**: the asked-about or marked part pulses (fill to the mark colour, 1.2 s ease-in-out, 2 cycles) and its label goes bold.
- F13 keeps no memory between requests (PLATFORM_CONSTRAINTS.md): reuse the visit's knee SVG for most answers and only switch the highlight; ask F13 for a new picture only for a new concept (an everyday example). Show the caption text first, then draw the SVG in; F13 takes about 1-3 s.
- While F13 works: a slim mono step list (refs 06, 07): `plan 0.8s · draw 1.9s · check · 3D` with ticks.

### 9. Data and APIs (CONTRACTS.md)

| Need | Route | State |
|---|---|---|
| Transcript or report → F13 request, marks, facts | `POST /api/live/prompt` (`source: transcript / report`) | Vitor's lane, not built: use `web/src/live/sample.ts` (labelled sample) |
| Draw + 3D | `POST /api/plan` → `POST /api/jobs` → `GET /api/jobs/{id}` | Built on the Python backend; offline: `frontend/public/sample/knee.svg`, `knee.glb`, `knee.manifest.json` |
| Patient answers | `POST /api/live/answer` | Not built: sample answers, flagged `sample` in the data (not on screen, D-031) |
| Phone code | `/api/verify/start`, `/api/verify/check` | Built |
| Events (taps, questions) | `POST /api/events` | Not built: keep them in local state for the demo |

Never invent anatomy labels or medical facts; every sample text is flagged as sample in the data and code, never on screen (D-031). No real patient data.

### 10. Build steps (firstmate starts with step 1)

| Step | What | Done when |
|---|---|---|
| 1 | **Stage + look.** Violet field, liquid-glass kit restyled (section 4), the Profile phase (3.1) on sample data, the particle body with the assemble transition and knee rings (6.2). Replace the scaffold's link list in `web/src/App.tsx` with the one stage. | The stage opens, the body assembles from empty → cloud → formed, cards slide in, rings glow; 60 fps on a laptop; reduced motion = fade |
| 2 | **Zoom.** Body → atlas knee → F13 knee GLB (6.3), driven by a phase change, no navigation | "Start live visit" plays it with no keys |
| 3 | **Live phase on the knee.** Move `web/src/live` + `web/src/doctor` from heart to knee; audio ribbon + transcript (7); topic cards fill from the sample transcript; topic card → F13 drawing with draw-in (8); red circle marks 2D + 3D; NEXT pill | The knee visit runs end to end on sample data |
| 3b | **Live translation** (7a): language pill, bilingual bubbles, edit tap, `language` passed on | German sample transcript reads live in Turkish; without the route it shows the original |
| 4 | **Home + Ask in one space.** NEXT carries the stage on, the doctor's marks, ask box, camera to the answered part, caption, breadcrumb (3.3, 3.4) | One typed question flies to the kneecap and answers in place |
| 4b | **Take home** (3.3): YOUR VISIT panel, summary, transcript timeline with thumbnails, questions for next visit, download | Sample visit shows summary + 3 sections; tapping one flies to the part |
| 5 | **MRI report way in.** "I have my MRI report" → paste → same flow (`source: report`) | A pasted sample report opens the marked knee |
| 6 | **Real APIs** as Vitor's lane ships them (9) | Sample fallbacks still work with no keys |

### 11. Brief for firstmate

```text
Project: diaphana (repo mmd-art/body-explained), branch philipp_ui, folder web/.
Read docs/FRONTEND.md completely, then AGENTS.md, docs/CONTRACTS.md, docs/DESIGN.md (glass recipes),
notes/HUMAN_ATLAS.md and every image in frontend_references/ (README has the table).
Build step N of section 10 (start with step 1). One stage, no pages, no links (section 2).
web/ already has kit/ (glass components), doctor/ (board + marking), live/ (screen + transcript),
body3d/ (particle heart): keep and reshape them; switch heart -> knee. Borrow from frontend/
(Artem's viewer: GLB loading, sanitizeSvg) by importing or copying, without editing frontend/.
Do not edit prototype/, backend/ or server/routes/live.mjs. Clio has no licence: re-implement.
Never invent anatomy labels or medical facts; flag every sample in the data and code. The screen carries no disclaimer, hint, sample or warning text (D-031).
Commit small on philipp_ui with one-sentence subjects; `git pull --rebase` and scripts/gate.sh before
each push. Report: outcome, files changed, checks run, what was skipped. Then wait for "next step".
```

## C. glendonC design survey (from bigberlin2/body-explained/notes/DESIGN_SURVEY.md)

<!--
Status: snapshot - read 2026-11-28 from github.com/glendonC repos by four agents; values quoted with file paths
Checked against: 068ae8e
-->

Our chosen direction is in docs/DESIGN.md. This is the raw evidence per repo.

### Design system extraction: glendonC/1321 and glendonC/halfturn-hack
Clones: ./1321, ./halfturn-hack (shallow, code not run). Paths relative to each repo.

### 1321 (web, light "paper + teal glass")
- Frameworks: Astro ^7 + @astrojs/react, React ^19.2.7, motion ^12.42.2 (`motion/react`), @xyflow/react, d3-hierarchy, astro-icon + @iconify-json/ph (Phosphor icons), zustand. No Tailwind; plain CSS in `src/styles/*.css` (package.json).
- Fonts: Instrument Sans 300/400/500 + IBM Plex Mono 400/500 via Google Fonts `<link>` in `src/layouts/SiteLayout.astro:31-34` (display=swap). Tokens `--font-sans: "Instrument Sans","Helvetica Neue",Helvetica,Arial,sans-serif`, `--font-mono: "IBM Plex Mono",ui-monospace,...`; weights `--weight-thin 300/regular 400/medium 500` (`src/styles/tokens.css`). Body: antialiased, `text-rendering: geometricPrecision`, `font-synthesis: none` (`base.css`).
- Colours (`src/styles/tokens.css`): ink #161d1b (soft .72, muted .5 alpha); paper #f7faf8, elevated #ffffff, soft #eef4f1; line rgba(22,29,27,.1)/.16. Palette triplets (color/ink/soft): coral #f16b50/#9f3f2d/#ffe1d8; citron #dce75b/#687316/#eef1c8; blue #a9cae6/#3f7098/#e2eef5; lilac #d7b8dd/#76558d/#eee2f3; peach #f3c7a6/#9b5c25/#f6e1c9; teal (default/accent) #2a6b66/#1d5752/#cce8dc, selected via `data-palette`. Accent control gradient 180deg #357f79 -> #2a6b66 (hover #3d8b84 -> #2f746e). gold #b8963f/#8a6f2a; flag #8c342a; stop #e23d2d (hot #c9301f); hold #5f6f6b; player-deep #10201d.
- Type scale: hero h1 `clamp(2.35rem,4.2vw,3.35rem)` weight 300 (mobile `clamp(1.95rem,10.4vw,2.35rem)`); hero lede 1.1rem; buttons 0.9rem/500/+0.01em; small labels 0.72-0.86rem; mono uppercase eyebrows .65-.72rem, letter-spacing .04-.06em (`hero.css`, `buttons.css`, `studio/runtime/production/*.css`).
- Spacing: `--page-x: clamp(20px,5vw,72px)`, `--interior-main-start: 132px` (116px <=640px); button padding 0 18px, min-height 42px.
- Radii: `--radius 10px`, `--control-radius 12px`, `--squircle-radius 22px`; header 18px; others 9/11/14px, pills 999px.
- Glass: blur 16px (compact) / 30px (panel), saturate 1.35 / 1.7; header & panels `blur(22px) saturate(1.25-1.55)`; `--glass-shadow: inset 0 1px 1px rgba(255,255,255,.72), inset 0 -1px 2px rgba(23,59,58,.08), 0 18px 55px rgba(26,70,66,.12)`; glass borders rgba(255,255,255,.58/.72/.88).
- Buttons (`buttons.css`): `.button` radius 12px, inline-flex, hover translateY(-1px), transitions 160ms ease. Variants: primary (white glass gradient 135deg .94->.72, blur 18px sat 1.4, text #16342e), accent (teal gradient, text #f4fbf9), quiet (1px line border, rgba(255,255,255,.52)). Labels sentence case ("Open Studio", "Return home"). Keyboard hints: `<kbd>space</kbd>` in `src/studio/Dock.tsx:108`, `<kbd>Esc</kbd>` in `AgentPanel.tsx:545`, aria-keyshortcuts ArrowLeft/Right.
- Nav (`src/components/GlassNav.astro`, `header.css`): fixed, wordmark "1321" + breadcrumb; links Method / Journey / Benchmarks / Outcomes / API + CTA "Open Studio"; on scroll becomes floating pill: top 10px, padding 8px 10px 8px 14px, bg rgba(247,250,248,.76), blur 22px sat 1.35, shadow `inset 0 1px rgba(255,255,255,.8), 0 12px 36px rgba(22,29,27,.08)`; 220ms ease transitions.
- Hero: full-bleed photo (100svh) + radial teal scrims, white text #fbfff9 with text-shadow `0 2px 26px rgba(4,30,24,.3)` (`hero.css`).
- Motion: CSS 160ms/200ms/220ms ease, `cubic-bezier(0.22,1,0.36,1)`; motion/react variants 0.12/0.18/0.32/0.42s (`AgentPanel.tsx:55-77`); reduced-motion forces 0.01ms.
- 3D/canvas: no three.js. Custom WebGL2 GLSL 300 es shaders: `src/components/atmosphere/{renderer.ts,shaders.ts,AtmosphereField.astro}` (rAF loop) and per-agent material `src/studio/agentMeshRenderer.ts` (caustics, grain, noise).
- Copy tone: sentence case, plain, code comments are reasoned prose ("the stop: the one control that interrupts work, so it is the one bright red"); uppercase only for mono eyebrows/table heads.

### halfturn-hack (mobile, Expo / React Native)
- Frameworks: Expo 54, React Native 0.81.5, expo-router 6, react-native-web, zustand, lucide-react-native icons, expo-blur, expo-glass-effect (native iOS 26 GlassView), expo-linear-gradient, react-native-svg, expo-haptics, vision-camera + mediapipe pose (package.json). No CSS/Tailwind; tokens in `src/theme/*.ts`.
- Fonts: no custom fonts; system (`System` iOS / `sans-serif` Android), mono Menlo/monospace (`src/theme/typography.ts`, `glass.ts`).
- Two themes. Dark drill HUD (`colors.ts`): ink900 #070A0E, ink800 #0B0F14 (bg), ink700 #141B24, ink600 #1C2630, ink500 #27323D, ink400 #3A4854, slate400 #5E6E7C, slate300 #9BAAB8, slate100 #D7E0E8, white #F5F8FA; teal #2DD4BF (primary), cyan #22D3EE (left), orange #FB923C (right), lime #A3E635, rose #FB7185, red #F43F5E, purple #C084FC, amber #FACC15, green #34D399.
  Light "Liquid Glass" (`glass.ts`): bloomWarm #FBF7F0, base #F6F2FA, mist #EDE7F6; ink #181425, inkSoft #403A50, inkMuted #6D6780, inkFaint #9A94A8; bloom gradient #C9C3DF -> #E6E1F1 -> #F2EFF6 -> #EFECF5 (0/.26/.56/1); section accent gradients e.g. home #FCEBA4,#F2D9E6,#CDBEF5,#B7C3F4 solid #8E77E6; audio #BEF3E4->#A6D8F2 #1FB49A; voice #E7D8FB->#C6B3F7 #7C60E4; vocab #FCE9A6->#F7C9A0 #D89A2E; field #C3ECFB->#AFC4F7 #4386DE; feedback #FAD1E4->#DCC7F5 #DB5F9E; data #FBCBC0->#F6B8C4 #E05A54; underglow #A085F6.
- Type: dark scale 12/14/16/18/22/28/40/56/88 (weights 500/600/400/600/700/800/800/900). Glass scale: hero 72/200/-1.5, display 48/200, numeral 40/200 tabular, title 24/600, subtitle 17/600, body 15/400, label 13/600, overline 11/700 +1.6 UPPERCASE, caption 12/500.
- Spacing 4pt: 0/4/8/12/16/24/32/48/64; hitSlop 12 (`spacing.ts`). Radii: 8/12/16/24/999; glass chip 16, card 24, lozenge 26, squircle 20, pill 999, `borderCurve: 'continuous'`.
- Glass/shadow: fills rgba(255,255,255,.36/.55/.74/.30), border rgba(255,255,255,.75), BlurView intensity 26/48/74, sheen .55->.12->0; shadows card #2A2340 op .08 r22 y10, floating #251E3C op .14 r30 y14 (`glass.ts`, `components/glass/GlassSurface.tsx`).
- Buttons (`src/components/Button.tsx`): radius 16, paddingH 24, sizes md/lg/xl use font 18/22/28; also GlassPill, GlassIconButton. Labels mostly sentence case ("Clear data", "Keep screen awake"), stat labels UPPERCASE ("AVG SESSION", "CUES FIRED"). No keyboard hints (mobile).
- Nav: custom `GlassTabBar` in `app/(tabs)/_layout.tsx`; tabs index/stats/history/profile.
- Motion (`src/theme/motion.ts`): durations 160/220/320ms, LayoutAnimation easeInEaseOut fade/scaleXY; haptics.
- 3D/canvas: none; SVG (HalfTurnArc, Sparkline, PoseOverlay, TrackingRing).
- Copy: terse coaching labels, sentence case, cue colour-coded (left cyan / right orange).

### Design systems: glendonC/many-minions and glendonC/mercature
Shallow clones at scratchpad/glendon/{many-minions,mercature}. Code was read, never run.

### 1. many-minions
**Stack** (package.json): Next ^16.3.2, React ^19.2.8, plain CSS Modules (no Tailwind), lucide-react ^1.34.0 icons, motion ^13.4.2, @visx/* ^4 charts, border-beam ^1.3.0, thinking-orbs 0.3.1.
**Fonts** are loaded in src/app/layout.tsx from `@fontsource-variable/hanken-grotesk/wght.css` and `@fontsource-variable/source-sans-3/wght.css`.
- `--font-display: "Hanken Grotesk Variable", "Arial Narrow", "Helvetica Neue", sans-serif`
- `--font-body: "Source Sans 3 Variable", ui-sans-serif, system-ui, ...`
- Weights: `--weight-regular: 400`, `--weight-medium: 450`, `--weight-strong: 500`. h1–h6, b, strong and th are set to 500 (from globals.css). Nothing is heavier than 500.
- Body: 1rem, line-height 1.55, antialiased.

**Colour** (src/app/globals.css :root, light theme). Neutrals follow the Notion warm grey scale.
- bg/map-paper `#f7f7f5`, bg-subtle `#fbfbfa`, bg-muted `#efeeeb`, surface `#ffffff`, text/graphite/action `#1f1e1b`, action-hover `#000000`, text-secondary/slate `#6b6a65`, slate-dark `#48463f`, hairline `#e3e2e0`, mark-plate `#e9e8e4`, stage `#191919`
- Single accent "route-teal" (actually blue): `#3b5bdb`, dark variant `#2f4ac0`, route-mist `#e8edfc`. Coral `#f06445`, coral-mist `#f1ded9`
- Status: danger `#b0362a`, success `#2e703f`, warn `#8a5a12`
- Brand: minion-blue `#4546c8`, minion-yellow `#f5b82e`, minion-green `#55ad68`, minion-coral `#f06445`. Vendor: `#4c78c2` `#756ba9` `#347361` `#a85a50`
- Pastel tints: lilac `#d9cdf7`, sky `#c9def5`, mint `#c8ecd9`, peach `#f6d9c4`, rose `#f5cfdc`, lemon `#f3ebbd`
- hover-fill `rgb(31 30 27 / 6%)`, selected-fill `rgb(31 30 27 / 9%)`. Tooltip bg `#1f1e1b`
- Dark theme (prefers-color-scheme plus `data-theme`): bg `#111111`, surface `#202020`, raised `#252525`, text `#ededec`, secondary `#a8a7a3`, hairline `#2f2f2f`, accent `#8fa6ff`, danger `#f0736a`, success `#6fcf8a`, warn `#e0a83c`
- Grain: an SVG feTurbulence noise data-URI (`--mesh-grain`)

**Type scale**: no token scale. These are the most frequent literal sizes across src/**/*.css: 0.8125rem (58), 0.78rem (47), 0.75rem (44), 0.72rem (41), 0.82rem, 0.875rem, 0.9375rem, 1rem. UI text is small, 12–15px. Letter-spacing values: -0.02em, -0.01em, -0.045em (display), and 0.14em/0.06em for the 20 uppercase labels.
**Layout and spacing**: `--container: 80rem`, `--gutter: clamp(1.25rem, 4vw, 4rem)`. Rail is 3.5rem compact and 14rem open, icon box 2.1rem (ProductChrome.module.css:574-577).
**Radii**: `--row-radius 0.625rem`, `--card-radius 0.875rem`, `--glass-radius 0.9rem`, button 0.5rem, plus 999px pills and 50% circles.
**Shadows and glass**: `--surface-shadow: 0 6px 24px rgb(0 0 0/8%), 0 1px 3px rgb(0 0 0/6%)`, `--panel-shadow: 0 24px 60px rgb(0 0 0/14%), 0 2px 8px rgb(0 0 0/6%)`, focus ring `0 0 0 2px surface, 0 0 0 4px #3b5bdb`. Glass is turned off: a comment says the theme "is flat now" and `--glass-blur: none`. Only a few backdrop-filter blur(10–14px) uses remain.
**Buttons** (src/components/ui/Button.module.css): heights 28px default, 24px sm, 32px lg. Radius 8px, 13px type at weight 400, 14px lucide icons, gap 6px. Kinds: ghost, secondary (hairline border), tonal (6% ink fill), solid (ink bg, white text, at most one per surface), danger (soft coral). Pressed state is `scale(0.97)`. No lift. Labels use sentence case ("Get started").
**Keyboard hints**: `<kbd>⌘</kbd><kbd>K</kbd>` on CommandSearch with aria-keyshortcuts "Meta+K Control+K". Sheets and menus show an Esc kbd.
**Nav**: a left product rail (ProductChrome) that collapses and expands at 180ms `cubic-bezier(0.22,0.78,0.2,1)`. The public header pill has the links "Meet / Why / How" (siteHeaderCopy.ts).
**Panels and cards**: opaque white, hairline border, small shadow, 0.875–0.9rem radius. Scrims are 12% (panel) and 20% (dialog).
**Motion**: `--ease-out cubic-bezier(0.23,1,0.32,1)`, `--ease-in-out cubic-bezier(0.77,0,0.175,1)`, 140ms/220ms, 40ms stagger. `[data-enter]` fades up from 4px using `@starting-style`. Reduced motion zeroes all of it. The motion library is used in settings, usage and operations.
**Canvas and 3D**: 2D canvas only (DotField, GraphSurface, RunCanvas). Animated "minion" mascots are built from SVG/CSS (components/brand). No WebGL dependency.
**Copy tone**: plain sentence case and calm statements. Copy lives in *Copy.ts files. Examples: "Your autonomous team for commerce work.", "Get started", "Works with". Example requests are real-sounding tasks ("Which products have no stock left?").

### 2. mercature
**Stack**: Vite 8.3.1, React 19.3.0, plain global CSS (no Tailwind, no UI library), a hand-rolled icon set (src/ui/icons.tsx) and primitives (src/ui/*). Also onnxruntime-web, @huggingface/tokenizers, bot-avatars, thinking-orbs 0.3.2. No animation library.
**Fonts**: Outfit, self-hosted woff2 at weights 300, 400 and 500, `font-display: swap` (src/style.css:1-18). Stack: `Outfit, system-ui, sans-serif`. The theme-color meta is `#f6f7f7` (index.html).
**Colour** (src/style.css :root, light theme; no prefers-color-scheme block found):
- paper `#f6f7f7`, surface `#ffffff`, ink `#1d2125`, muted `#5d6369`, field `#8a9095`, line `rgb(29 33 37/0.12)`, hairline `/0.1`, hairline-strong `/0.18`, ground `color-mix(ink 4%, paper)`
- Primary is a gradient: `linear-gradient(145deg, #3a3f43, #202427 55%, #141618)`, hover `#474d52…`, on-primary `#f3f4f5`, ui-primary-hover `#30353a`
- Status: reachable/accent `#1f5fa8` (fill `#cfe0f5`), blocked `#a6501c` (fill `#f6d2b8`), unknown `#5f6368`, error `#a33b2e` / `#fdf0ec`, barrier `#e0905f`
- 17 "kind" hues, e.g. steps `#b48cff`, kerb `#f2d13b`, broken `#ff7a9c`, ramp `#5fd47a`, handrail `#33d1d6`
**Type scale**: xs 13, s 14, m 15, l 17, xl 22px, guide 18px, display `clamp(40px, 6vw, 84px)`. Leading 1.2/1.4/1.5. Tracking -0.01em, -0.02em (titles), 0.08em (caps). A comment says "Nothing reads below 13 px".
**Spacing**: 2/4/8/12/16/24/32/48px (`--space-0..7`). Tap target 44px.
**Radii**: xs 6, s 8, m 12, panel 14, sheet 16, l 20, pill 999px.
**Shadows and glass**: shadow-s `0 1px 2px rgb(20 22 24/.06), 0 4px 12px rgb(20 22 24/.06)`, shadow-panel `0 2px 6px -2px …/.08, 0 16px 40px -10px …/.22`, shadow-lift. Glass is central: `--glass-filter: blur(24px) saturate(160%)`. glass-charcoal `rgb(27 30 33/0.82)` has 0.5px inset edges, glass-light `rgb(250 251 251/0.76)`. Text on the map uses a multi-layer halo text-shadow.
**Buttons** (src/ui/ui.css:48-70): every button has a 44px hit box with a slimmer ::before shape drawn inset 7px. Text button radius 8px. The primary is a pill with 18px padding, an ink fill, an inset highlight and a small shadow. Icon button is a circle with an 18px icon and can sit on a charcoal-glass surface. Labels are 14px at weight 500, letter-spacing -0.005em. Icons are 16px. Disabled opacity is 0.4.
**Keyboard hints**: `.ui-kbd` is a 20px keycap with 5px radius and an inset hairline plus a bottom edge, 13px at weight 500 (ui.css:88). Kbds sit inside the primary button.
**Panels**: `.ui-panel` is charcoal glass by default, radius 14px, padding 2px 14px 8px, 52px header, 15px/500 title. `data-tone=light` and a `data-size=card` variant (radius 12px). Panels enter with a 240ms translateY(4px) scale(.985) animation.
**Nav**: no app shell. It is a map-first spatial workspace with a floating top bar (60px gradient fade in kit.css) and floating panels and sheets.
**Motion**: `--ease cubic-bezier(0.2,0.7,0.2,1)`, ease-in-out `cubic-bezier(0.45,0,0.2,1)`, hover 120ms, fast 160ms, panel 240ms, slow 400ms. Press scale 0.97, 100ms. Hover lift -1.5px. 60 CSS @keyframes.
**3D and canvas**: WebGL2 renderer (src/space3d/render.ts:206, `getContext('webgl2', …)`), 2D FxCanvas, labelled photos, map.
**Copy tone**: sentence case and conversational, with a game-style guide dialogue ("What is there now?", "Is that right?", "In your words", "Is the ticket booth step-free?"). Uppercase is used only 4 times.

### Design system: glendonC/siterra and glendonC/boopy
Paths relative to scratchpad/glendon/<repo>. Only values read from files; "not found" means not checked/located.

### siterra (web app: apps/web)
- Stack (apps/web/package.json): Next 16.4.1, React 19.3.1, three 0.169.0, maplibre-gl 6.14.0 + maplibre-contour 0.1.1, motion 14.1.0, zod. No Tailwind, no UI kit: CSS Modules (components/**/*.module.css) + CSS custom properties.
- Fonts: @fontsource-variable/ibm-plex-sans (variable), @fontsource/ibm-plex-mono 400 + 500, imported in apps/web/app/layout.tsx. Stacks (design/tokens/siterra.css): --font-sans "IBM Plex Sans", "IBM Plex Sans Arabic", "Noto Sans Tifinagh", system-ui...; --font-condensed "IBM Plex Sans Condensed"; --font-mono "IBM Plex Mono", ui-monospace, "SF Mono", Menlo.
- Token sources: design/tokens/siterra.css (generated from siterra.tokens.json, v1.3; light default, data-theme="dark"); app/daylight.css (in use: --paper/--ink etc.); app/obsidian.css (data-theme="obsidian" for instrument views).
- Core colours (light): paper/canvas #f2efea, ink/text-primary #2b2925, secondary #6b6762, tertiary #6a6764, surface/card #fdfdfc, subtle #efeeed, accent/selected #b5561f, border-default #a8a6a3, control border #878481, hairline rgb(43 41 37/0.16), card-glass rgba(253,253,252,0.78), veil rgba(242,239,234,0.72). Status: danger #b53e35/#fee9e5, warning #8f5c16/#fdebd8, success #1d773b/#e2f4e5, info #226bac/#e3f0fe.
- Dark (siterra.css): canvas #171513, sunken #1f1d1b, surface #272623, overlay #302e2c, text #efefed / #d8d7d4 / #bfbebb, focus ring #cfab6d.
- OKLCH "triad" (obsidian.css) light: blue #1d6fe8, red #d94838, yellow #d48817, green #1e824c (soft = 12% alpha); obsidian dark: #4d9bff, #f26b5b, #f2b238, #3dbe7a. Keycap bg #3d4248, ink #ffffff.
- Data ramps: NDVI #f3e7a7 #d4c157 #a0a818 #60920c #217825 #0e572d #19341f; categorical #cb5a1a #6b359b #1a9388; rain #a0cff7 #6ba1dc #4273bb.
- Type scale (siterra.css): display 28/34 w500 -0.56px; title 22/28 w500 -0.22px; heading 16/22 w500; body 14/20 w400; label 12/16 w500; small 12/16; identifier 12/16 mono; hero-opening 48/52 w400; hero-sky 48/54 -0.24px; hero-figure 44/50 w300; hero-statement 22/30; hero-command 17/24; hero-body 15/22; hero-range 12/16 w500 +1.2px; credit 10/14 mono. Weights used: 300, 400, 500 only.
- Spacing: 0,2,4,8,12,16,20,24,32,40,48,64px (--space-*).
- Radii tokens: island 12, card 0, control 8, chip 6, pill 999, key 3. Actual CSS most frequent: 2.5px(14), 2px(13), 4px(11), 6px(10), 3px(9), 1px(9), 999px(8) -> near-square, sharp.
- Shadows: island 0 1px 2px rgb(43 41 37/.08), 0 8px 28px rgb(43 41 37/.1); popover ...0 6px 18px .1; dialog ...0 12px 40px .18; control 0 8px 24px rgb(43 41 37/.08). Dark island 0 8px 24px rgb(0 0 0/.36), 0 1px 2px rgb(0 0 0/.24).
- Glass: backdrop-filter blur(20px) saturate(1.25); blur(20px) saturate(1.22) brightness(1.04); blur(14px) saturate(1.08); blur(26px) saturate(1.06); blur(18px) saturate(0.6); blur(6px). Atmosphere gradient --detroit-atmosphere (obsidian.css).
- Buttons (components/controls/Control.module.css): .control 34px tall, padding 0 14px, 1px hairline border, radius 2px, transparent, 400 13px/18px; hover fill rgb(43 41 37/.05). .primary: text only, no border, 500 13.5px, +0.01em, hover -> triad blue. .withKey: standalone 22x22 keycap (radius 3px, mono 500 12px, +0.03em) left of plain grey text, no outer border. Transitions 140ms ease-out. Keycap glyphs seen: ESC, SPACE, ↵, ⌫, CLICK, DRAG, Esc (uppercase). text-transform: uppercase used 9x.
- Layout tokens: island inset 16, hit target 44 (min 24), sheets 400/440/480px, legend 280, case card 440, stack-below 960px.
- Motion: durations feedback 120, reveal 220, panel 280, compose 360, camera 900/2400, arrival 2800, stagger 40ms; easing standard cubic-bezier(0.22,1,0.36,1), exit cubic-bezier(0.4,0,1,1). motion lib dependency present.
- 3D: three.js scenes in lib/instruments/valley/scene/* (terrain, cutaway, layer-stack, sheets, stage), lib/overview/scene/*; MapLibre map with hillshade/contours (map-* tokens).
- Tone: precise, sourced, scientific (comments cite contrast ratios "5.2:1", "VC-01" rules; title "Siterra").

### boopy (Meta Quest 3 Unity app + Node service; no web frontend)
- Stack: Unity 6000.3.25f1, Meta XR SDK core + MR Utility Kit, XR Hands, OpenXR (quest/Packages/manifest.json); TextMeshPro. service/: Node >=24.15, Biome, no UI.
- Fonts: IBM Plex Sans Regular + Medium, IBM Plex Sans KR Regular + Medium as TTF in quest/Assets/Boopy/Resources/Fonts/.
- Colours (quest/Assets/Boopy/Runtime/SpatialTheme.cs): Panel rgb(16,17,18) @0.94 alpha; Control rgb(36,38,40); Emphasis rgb(52,55,58); Text rgb(243,244,243); Secondary rgb(184,188,191); Porcelain rgb(232,235,233); Cyan (0.43,0.89,0.94) [~#6de3f0]; ActionRest same @0.55; Amber (0.914,0.773,0.541); Ember rgb(229,185,140).
- Type (world units, TMP): Title 0.27, Body 0.23, Utility 0.20; panel Width 0.56m, Padding 0.015, Gap 0.014, Target 0.060.
- Motion: RevealSeconds 0.320. Chips: Packages/com.boopy.client/Runtime/ChipStyle.cs (not detailed).
- Tone (README.md): plain, second person, short sentences ("Point at something through Quest 3...").

### glendonC misc repos: design-system extraction
All paths relative to scratchpad/glendon/. Only values read from files.

### clankybuddy (web game, vanilla JS + Vite ^7)
- Framework: vanilla JS + Vite (packages/web/package.json). Canvas/stage game (packages/web/src/main.js, styles/stage.css).
- Fonts: Inter + InterDisplay via https://rsms.me/inter/inter.css (packages/web/index.html:10); mono "SF Mono", ui-monospace... (styles/tokens.css)
- Colours (dark, styles/tokens.css): --bg #08080a, --surface #101013, --surface-2 #16161a, --border #1c1c22, --border-2 #2a2a31, --fg #ededf0, --fg-2 #888892, --fg-3 #5a5a63, --mood-positive #34d399, --mood-negative #f87171, --char-accent #ededf0, --char-accent-glow rgba(237,237,240,0.22), --surface-overlay rgba(10,10,14,0.96), --surface-translucent rgba(10,10,14,0.78). Light theme redefined lower in same file.
- Type scale: 11 / 12 / 13 / 15 / 20 / 30px (--t-xs..--t-xl), weights 400/600; display roles 24-44px, stat hero clamp(28px,3vw,40px).
- Radii (most used in styles/): 999px (24x), 4px, 6px, 8px, 50%, 3px.
- Shadows: --shadow-popover inset 0 1px 0 rgba(255,255,255,0.06), 0 18px 48px rgba(0,0,0,0.42); --shadow-tooltip 0 12px 32px rgba(0,0,0,0.5); slot buttons use bevel gradient + inset highlights (--slot-bg, --slot-shadow).
- Motion: --ease cubic-bezier(0.25,0.1,0.25,1), --ease-spring cubic-bezier(0.16,1,0.3,1), 140/220/320ms.
- Tone: irreverent meme ("Beat up filthy clankers", "chud ngmi developers").

### mobile-surfaces (iOS Live Activities lib; Astro docs site + Expo app)
- Site: Astro ^5 + Tailwind v4 (apps/site/package.json, apps/site/src/styles/global.css). App: Expo ~55, React Native 0.83.6.
- Fonts: Geist + Geist Mono via @fontsource-variable (global.css).
- Site colours (@theme): ink #0a0a0a, paper #fafaf7, cream #f5efe0, coral #ffd6cc, mint #d6efd9, lavender #e0d8f4, rose #fcd6e3, sky #d4e4f7. Pastel bento.
- Radii: --radius-tile 28px, --radius-card 16px. Hairline border rgba(10,10,10,0.08).
- App palette (apps/mobile/src/theme.ts): surface #F7F5F0, surfaceElevated #FFFFFF, primary #7BA591, accent #C97B63, inkPrimary #1F1B16, inkSecondary #6B6359, success #6E9F7E, warning #D4A24C, dangerSurface #FDE2DD, dangerText #7A2922, disabled #CFCEC9.
- No 3D. packages/tokens is push tokens, not design tokens.
- Tone: dry technical ("wire format for iOS Live Activities... every silent-failure mode enforced as a CI invariant").

### albedian (3D astronomy app; React 19 + three 0.187 + Vite 6, plus webgpu-spike)
- Fonts: self-hosted Geist / Geist Mono variable woff2 (apps/web/src/styles/fonts.css; /fonts/geist/Geist-wght.woff2).
- "Look" tokens (apps/web/src/styles/look-tokens.css): field #000000, ink #f4f3ef, night #0b0b0b, ink-2 rgba(244,243,239,0.66), ink-3 0.48, hair 0.14, line 0.88, wash 0.1; evidence colours observed #f4f3ef, catalog #c9daff, predicted #f5b83d, simulated #a78bfa; tracking -0.01em; logo weight 600, tracking -0.048em, 21px.
- HUD (albedian.css): --alb-bg #07080a, glass rgba(13,15,20,0.82), glass-strong rgba(10,12,16,0.92), border rgba(200,206,216,0.14), text #edeff2 / #8e95a2 / #5e6572, accent #8ab4d8, gold #d4b483.
- Controls: heights 36/48/44px with font 15/17/16px; tags 28px h, 13px. Radii (hud-tokens.css): pill 100px, palette 12px, item 8px, key 5px.
- Blur: backdrop-filter blur(14px) most used; also 8/12/16px.
- Motion: spring cubic-bezier(0.175,1.4,0.32,1) 1200ms; standard (0.4,0,0.2,1); frame-in (0.16,1,0.3,1) 400ms; words-in 300ms delayed 120ms rising 6px, 20ms stagger; press scale 0.97 / 150ms; sheet (0.37,0.37,0.08,1.05) 500ms; reduced-motion block present.
- Tone: poetic tagline "See (Beyond) the Night Sky. Start from your photograph, not an anonymous universe."

### isogon (wildfire simulation site; React 19 + three ^0.187 + Vite 6)
- Fonts: Geist 300-700 + IBM Plex Mono 400/500 via Google Fonts (css2 URL in website/).
- Tokens (website/src/styles/system.css): night #080b11, plate rgba(8,11,17,0.82) with blur(12px), ink #f3f4f6 / #c3c8d1 / #9aa1ad / off #6b7280, edge #7c8392, rule #2b303a, focus #d6f1ff, detection #8fd6f5, modis #ff7a45, caution #e9c46a, fail #ffb08a.
- Type: display 40/44, title 22/28, body 15/22, label 13/18, fine 12/16; weights 300/400/500.
- Spacing 4/8/12/16/24/32/48/64, gutter clamp(16px,1.7vw,32px). Corner brackets 8px, 1.5px stroke, 4px gap (instead of rounded cards).
- Motion: cubic-bezier(0.22,1,0.36,1), 160ms / 420ms.
- Tone: sober scientific, numbers-first ("graded against... VIIRS, which it never saw").

