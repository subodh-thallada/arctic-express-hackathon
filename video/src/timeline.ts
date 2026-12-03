import timings from "./timings.json";

export const FPS = 30;
// Breath before each line and after the last, so cuts never clip a word.
const LEAD = 0.3;
const TAIL = 0.25;
const END = 1.6;

export type SceneId = "hook" | "intro" | "start" | "watch" | "score" | "make" | "approve" | "business" | "stack" | "close";

export type Word = { w: string; s: number; e: number };
export type Scene = { id: SceneId; from: number; frames: number; voiceFrom: number; voiceSeconds: number; words: Word[] };

export const SCENES: Scene[] = (() => {
  let at = 0;
  return timings.map((t, i) => {
    const last = i === timings.length - 1;
    const seconds = LEAD + t.seconds + TAIL + (last ? END : 0);
    const frames = Math.round(seconds * FPS);
    const scene: Scene = { id: t.id as SceneId, from: at, frames, voiceFrom: at + Math.round(LEAD * FPS), voiceSeconds: t.seconds, words: t.words };
    at += frames;
    return scene;
  });
})();

export const TOTAL = SCENES.reduce((n, s) => n + s.frames, 0);
export const scene = (id: SceneId) => SCENES.find((s) => s.id === id)!;
