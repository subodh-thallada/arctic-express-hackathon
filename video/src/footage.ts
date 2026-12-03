import type { Cam } from "./parts";

// Where each demo scene cuts into the screen recording of the deployed canvas (public/footage/run.mp4, 1920x1080,
// a live creem.io run on 2026-12-03). `start` is seconds into the recording; cam x/y is the page point at the frame's
// centre, in recording pixels. The approve scene uses the product's own v7 screenshot, as the live run had no
// trend past the video line while it was recorded.
type Clip = { src: string; start: number; rate: number; cams: Cam[]; width?: number; left?: number; still?: boolean };
const SRC = "footage/run.mp4";

export const FOOTAGE: Partial<Record<"start" | "watch" | "score" | "approve", Clip>> = {
  start: {
    src: SRC,
    start: 3.5,
    rate: 1.15,
    cams: [
      { at: 0, x: 520, y: 470, z: 1.9 },
      { at: 150, x: 620, y: 520, z: 1.5 },
      { at: 330, x: 960, y: 540, z: 1 },
    ],
  },
  watch: {
    src: SRC,
    start: 17,
    rate: 2.2,
    cams: [
      { at: 0, x: 960, y: 540, z: 1 },
      { at: 150, x: 960, y: 540, z: 1 },
      { at: 300, x: 830, y: 760, z: 1.55 },
    ],
  },
  score: {
    src: SRC,
    start: 44,
    rate: 1,
    width: 1120,
    left: 70,
    cams: [
      { at: 0, x: 830, y: 330, z: 1.5 },
      { at: 330, x: 830, y: 260, z: 2 },
    ],
  },
  approve: {
    src: "footage/approve-ui.png",
    start: 0,
    rate: 1,
    still: true,
    cams: [
      { at: 0, x: 1100, y: 560, z: 1.3 },
      { at: 200, x: 1380, y: 620, z: 1.75 },
    ],
  },
};
