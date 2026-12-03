// Adapted from the team's earlier project many-minions (owner's permission).

/*
 * The four characters as clean outlines measured off their drawings (1600 px square art), moved
 * into a shared 100 unit box with every base on one floor. Pure maths at module load, so it is
 * safe to import during server rendering.
 *
 * The characters are named by silhouette here, not by any job: which agent wears which is decided
 * once, in `AGENT_LOOKS`, so the drawings never learn about the pipeline.
 */

export type Character = "crown" | "dome" | "rock" | "slab";

export const CHARACTERS: readonly Character[] = ["dome", "rock", "crown", "slab"];

export type AgentName = "Watcher" | "Verifier" | "Writer" | "Video" | "Publisher";

/** Pipeline order, which is also the order the cast stands in. */
export const AGENTS: readonly AgentName[] = ["Watcher", "Verifier", "Writer", "Video", "Publisher"];

export const CENTRE = 50;
/** Where every base sits in the shared box. */
export const FOOT = 94;

export const round = (value: number) => Math.round(value * 100) / 100;

/**
 * `[x, y, round, scallop?]` in the drawing's pixels. `round` is how far back along each edge the
 * corner starts to turn; a scallop bulges the edge to the next corner outward by that share of
 * half its length. Clockwise on screen, so "outward" is always to the left of travel.
 */
type Corner = readonly [x: number, y: number, round: number, scallop?: number];
type Stroke = readonly [x1: number, y1: number, x2: number, y2: number];

type Art = {
  brows: readonly [Stroke, Stroke];
  eyes: readonly (readonly [number, number, number])[];
  facet?: { corners: readonly Corner[]; tone: "deep" | "pale" };
  /** Height in box units; width follows the drawing so proportions survive. */
  height: number;
  ink: number;
  mouth: Stroke;
  outline: readonly Corner[];
};

const ART: Record<Character, Art> = {
  /* Six scallops across a crown wider than the waist, and a dark panel down the right side. */
  crown: {
    brows: [[677, 598, 754, 609], [875, 625, 956, 621]],
    eyes: [[710, 662, 19], [914, 675, 19]],
    facet: {
      corners: [[1052, 985, 0], [1100, 700, 0], [1236, 606, 8], [1180, 1212, 12], [1066, 1248, 0]],
      tone: "deep",
    },
    height: 88,
    ink: 13.5,
    mouth: [771, 721, 849, 726],
    outline: [
      [516, 1248, 34],
      [528, 850, 160],
      [448, 596, 26, 0.72],
      [532, 512, 0, 0.7],
      [670, 408, 0, 0.66],
      [850, 368, 0, 0.66],
      [1010, 404, 0, 0.7],
      [1146, 512, 0, 0.72],
      [1238, 592, 14],
      [1180, 1212, 16],
      [1066, 1250, 14],
    ],
  },
  /* Wider than tall: two gentle humps with a dip between, a long sloping right shoulder. */
  dome: {
    brows: [[548, 578, 624, 581], [809, 583, 884, 579]],
    eyes: [[585, 642, 25], [847, 642, 25]],
    height: 70,
    ink: 19,
    mouth: [669, 707, 753, 707],
    outline: [
      [258, 1166, 190],
      [262, 720, 400],
      [330, 430, 120],
      [590, 364, 400],
      [748, 426, 150],
      [960, 356, 400],
      [1120, 420, 140],
      [1404, 770, 260],
      [1408, 1166, 190],
    ],
  },
  /* A rock with a stepped top, a jagged crest at the top right, a dark face folding away. */
  rock: {
    brows: [[588, 728, 662, 733], [790, 747, 864, 746]],
    eyes: [[622, 778, 20], [824, 790, 20]],
    facet: {
      corners: [[1026, 952, 6], [1190, 622, 0], [1266, 1066, 10], [1196, 1170, 0]],
      tone: "deep",
    },
    height: 82,
    ink: 13.5,
    mouth: [688, 828, 762, 831],
    outline: [
      [480, 1142, 60],
      [444, 1010, 40],
      [576, 570, 22],
      [736, 540, 8],
      [780, 426, 10],
      [1036, 386, 6],
      [1064, 458, 3],
      [1012, 506, 3],
      [1126, 530, 3],
      [1092, 592, 3],
      [1190, 622, 4],
      [1266, 1066, 10],
      [1196, 1172, 6],
    ],
  },
  /* A slab leaning back with a notch in its top edge, standing on a pale flap at the left. */
  slab: {
    brows: [[709, 706, 781, 699], [891, 684, 962, 675]],
    eyes: [[752, 758, 18], [934, 738, 18]],
    facet: {
      corners: [[396, 1138, 10], [455, 682, 0], [552, 1196, 0]],
      tone: "pale",
    },
    height: 88,
    ink: 15,
    mouth: [811, 802, 883, 793],
    outline: [
      [396, 1138, 14],
      [455, 682, 0],
      [450, 366, 14],
      [568, 416, 6],
      [572, 350, 10],
      [1000, 474, 150],
      [1196, 1124, 40],
      [552, 1198, 10],
    ],
  },
};

type Point = readonly [number, number];

function outward(from: Point, to: Point): Point {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  return [(to[1] - from[1]) / length, -(to[0] - from[0]) / length];
}

function scallopOf(from: Point, to: Point, bulge: number) {
  const half = Math.hypot(to[0] - from[0], to[1] - from[1]) / 2;
  const sagitta = half * bulge;
  const normal = outward(from, to);
  return {
    apex: [(from[0] + to[0]) / 2 + normal[0] * sagitta, (from[1] + to[1]) / 2 + normal[1] * sagitta] as Point,
    radius: (half * half + sagitta * sagitta) / (2 * sagitta),
  };
}

/**
 * Each corner is a cubic that follows a circular arc through its turn, so a softened corner is
 * round rather than pinched, and an edge rounded from both ends past its middle is one curve.
 */
export function roundedOutlinePath(corners: readonly Corner[]) {
  const count = corners.length;
  const at = (index: number) => corners[(index + count) % count];
  const turns = corners.map((corner, index) => {
    const previous = at(index - 1);
    const next = at(index + 1);
    const toPrevious = [previous[0] - corner[0], previous[1] - corner[1]];
    const toNext = [next[0] - corner[0], next[1] - corner[1]];
    const lengthPrevious = Math.hypot(toPrevious[0], toPrevious[1]) || 1;
    const lengthNext = Math.hypot(toNext[0], toNext[1]) || 1;
    /* A scalloped edge meets its neighbours at a cusp, so its ends are never rounded. */
    const reach = previous[3] !== undefined || corner[3] !== undefined ? 0 : corner[2];
    const back = Math.min(reach, lengthPrevious / 2, lengthNext / 2);
    const cosine = (toPrevious[0] * toNext[0] + toPrevious[1] * toNext[1]) / (lengthPrevious * lengthNext);
    const turn = Math.PI - Math.acos(Math.max(-1, Math.min(1, cosine)));
    const handle = back === 0 ? 0 : ((4 / 3) * Math.tan(turn / 4)) / Math.max(Math.tan(turn / 2), 1e-6);
    const enter: Point = [
      corner[0] + (toPrevious[0] / lengthPrevious) * back,
      corner[1] + (toPrevious[1] / lengthPrevious) * back,
    ];
    const leave: Point = [
      corner[0] + (toNext[0] / lengthNext) * back,
      corner[1] + (toNext[1] / lengthNext) * back,
    ];
    return { enter, handle: Math.min(handle, 1), leave };
  });
  const point = (value: Point) => `${String(round(value[0]))} ${String(round(value[1]))}`;
  const parts = [`M${point(turns[0].leave)}`];
  for (let index = 0; index < count; index += 1) {
    const corner = corners[index];
    const nextIndex = (index + 1) % count;
    const next = corners[nextIndex];
    const turn = turns[nextIndex];
    if (corner[3] === undefined) {
      parts.push(`L${point(turn.enter)}`);
    } else {
      const { radius } = scallopOf(turns[index].leave, turn.enter, corner[3]);
      parts.push(`A${String(round(radius))} ${String(round(radius))} 0 0 1 ${point(turn.enter)}`);
    }
    if (turn.enter[0] !== turn.leave[0] || turn.enter[1] !== turn.leave[1]) {
      const k = turn.handle;
      const handleIn: Point = [turn.enter[0] + (next[0] - turn.enter[0]) * k, turn.enter[1] + (next[1] - turn.enter[1]) * k];
      const handleOut: Point = [turn.leave[0] + (next[0] - turn.leave[0]) * k, turn.leave[1] + (next[1] - turn.leave[1]) * k];
      parts.push(`C${point(handleIn)} ${point(handleOut)} ${point(turn.leave)}`);
    }
  }
  return `${parts.join("")}Z`;
}

function reachOf(corners: readonly Corner[]): Point[] {
  const points: Point[] = [];
  corners.forEach((corner, index) => {
    points.push([corner[0], corner[1]]);
    if (corner[3] !== undefined) {
      const next = corners[(index + 1) % corners.length];
      points.push(scallopOf([corner[0], corner[1]], [next[0], next[1]], corner[3]).apex);
    }
  });
  return points;
}

/**
 * A mirrored outline runs anticlockwise, which would turn every scallop inward, so it is walked
 * backwards; each scallop then belongs to the corner that now starts its edge.
 */
function reverseCorners(corners: readonly Corner[]): Corner[] {
  const reversed = [...corners].reverse();
  return reversed.map((corner, index) => {
    const owner = reversed[(index + 1) % reversed.length];
    const scallop = owner[3];
    return scallop === undefined
      ? [corner[0], corner[1], corner[2]]
      : [corner[0], corner[1], corner[2], scallop];
  });
}

export type Line = { x1: number; x2: number; y1: number; y2: number };

export type Figure = {
  body: string;
  bounds: { maxX: number; minX: number; minY: number };
  eyes: { rx: number; ry: number; x: number; y: number }[];
  face: { brows: [Line, Line]; ink: number; mouth: Line };
  facet: { d: string; tone: "deep" | "pale" } | null;
  footprint: { cx: number; rx: number };
  gloss: { rx: number; ry: number; x: number; y: number };
};

/* The drawing's dots vanish at rail size, so the eyes are grown and the strokes lengthened with them. */
const EYE_GROWTH = 1.8;
const STROKE_REACH = 1.3;

export function figureOf(character: Character, mirrored = false): Figure {
  const art = ART[character];
  const reach = reachOf(art.outline);
  const xs = reach.map((point) => point[0]);
  const ys = reach.map((point) => point[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = art.height / (maxY - minY);
  const middle = (minX + maxX) / 2;
  const x = (value: number) => CENTRE + (mirrored ? middle - value : value - middle) * scale;
  const y = (value: number) => FOOT - (maxY - value) * scale;
  const place = (corner: Corner): Corner => (corner[3] === undefined
    ? [x(corner[0]), y(corner[1]), corner[2] * scale]
    : [x(corner[0]), y(corner[1]), corner[2] * scale, corner[3]]);
  const keepClockwise = (corners: readonly Corner[]) => (mirrored ? reverseCorners(corners) : [...corners]);
  const outline = keepClockwise(art.outline.map(place));
  const base = outline.filter((corner) => corner[1] > FOOT - art.height * 0.12);
  const baseLeft = Math.min(...base.map((corner) => corner[0]));
  const baseRight = Math.max(...base.map((corner) => corner[0]));
  /* Left eye first on screen, whichever way the figure faces, so brows pair with eyes by index. */
  const order = <T,>(pair: readonly T[]) => (mirrored ? [...pair].reverse() : [...pair]);
  const eyes = order(art.eyes).map(([eyeX, eyeY, radius]) => {
    const rx = round(Math.max(radius * scale * EYE_GROWTH, 3.4));
    return { rx, ry: round(rx * 1.3), x: round(x(eyeX)), y: round(y(eyeY)) };
  });
  const growth = art.eyes.reduce((total, [, , radius], index) => total + eyes[index].ry - radius * scale, 0)
    / art.eyes.length;
  const line = ([ax, ay, bx, by]: Stroke, shift: number): Line => {
    const [x1, y1, x2, y2] = mirrored ? [bx, by, ax, ay] : [ax, ay, bx, by];
    const midX = (x(x1) + x(x2)) / 2;
    const midY = (y(y1) + y(y2)) / 2;
    const stretch = (value: number, centre: number) => round(centre + (value - centre) * STROKE_REACH);
    return {
      x1: stretch(x(x1), midX),
      x2: stretch(x(x2), midX),
      y1: round(stretch(y(y1), midY) + shift),
      y2: round(stretch(y(y2), midY) + shift),
    };
  };
  const brows = order(art.brows) as [Stroke, Stroke];
  const left = round(Math.min(x(minX), x(maxX)));
  const right = round(Math.max(x(minX), x(maxX)));
  const width = right - left;
  const height = art.height;
  /* The highlight stays on the upper left shoulder (the light does not flip with the figure), and
     above the eyes so a high face never wears it across an eye. */
  const glossRy = round(height * 0.13);
  const eyeTop = Math.min(...eyes.map((eye) => eye.y - eye.ry));
  return {
    body: roundedOutlinePath(outline),
    bounds: { maxX: right, minX: left, minY: round(FOOT - art.height) },
    eyes,
    face: {
      brows: [line(brows[0], -growth), line(brows[1], -growth)],
      ink: round(art.ink * scale * EYE_GROWTH),
      mouth: line(art.mouth, growth),
    },
    facet: art.facet ? { d: roundedOutlinePath(keepClockwise(art.facet.corners.map(place))), tone: art.facet.tone } : null,
    footprint: { cx: round((baseLeft + baseRight) / 2), rx: round(((baseRight - baseLeft) / 2) * 1.06) },
    gloss: {
      rx: round(width * 0.24),
      ry: glossRy,
      x: round(left + width * 0.34),
      y: round(Math.min(FOOT - art.height + height * 0.24, eyeTop - glossRy * 0.7)),
    },
  };
}

export type AgentLook = { character: Character; colour: string; mirrored: boolean };

/*
 * Who wears which drawing. The watcher is the wide low dome with its eyes level on the horizon;
 * the verifier is the squat rock that held its arms crossed; the writer is the crown that raised a
 * finger with an idea; the video agent is the slab, the closest thing to a screen. The publisher
 * has no drawing of its own, so it wears the crown mirrored in a slate grey, reading as a seal
 * rather than a second writer.
 */
export const AGENT_LOOKS: Record<AgentName, AgentLook> = {
  Watcher: { character: "dome", colour: "#4546c8", mirrored: false },
  Verifier: { character: "rock", colour: "#f06445", mirrored: false },
  Writer: { character: "crown", colour: "#f5b82e", mirrored: false },
  Video: { character: "slab", colour: "#55ad68", mirrored: false },
  Publisher: { character: "crown", colour: "#7a8296", mirrored: true },
};

export const AGENT_FIGURES = Object.fromEntries(
  AGENTS.map((agent) => [agent, figureOf(AGENT_LOOKS[agent].character, AGENT_LOOKS[agent].mirrored)]),
) as Record<AgentName, Figure>;

/*
 * One square every agent shares, so feet land on the same floor and relative sizes survive when
 * they stand in a row. Headroom covers the working bob; the bottom covers the contact shadow.
 */
export const VIEW_BOX = (() => {
  const figures = Object.values(AGENT_FIGURES);
  const minX = Math.min(...figures.map((figure) => Math.min(figure.bounds.minX, figure.footprint.cx - figure.footprint.rx)));
  const maxX = Math.max(...figures.map((figure) => Math.max(figure.bounds.maxX, figure.footprint.cx + figure.footprint.rx)));
  const top = Math.min(...figures.map((figure) => figure.bounds.minY)) - 4;
  const bottom = FOOT + 5;
  const size = Math.ceil(Math.max(maxX - minX + 4, bottom - top));
  const cx = (minX + maxX) / 2;
  return `${String(round(cx - size / 2))} ${String(round(bottom - size))} ${String(size)} ${String(size)}`;
})();

/** Each agent breathes and blinks on its own period, so five in a row never move as one. */
export const AGENT_TIMING: Record<AgentName, { blink: number; bob: number; delay: number }> = {
  Watcher: { blink: 3.7, bob: 1.6, delay: -0.4 },
  Verifier: { blink: 5.3, bob: 1.9, delay: -1.1 },
  Writer: { blink: 4.6, bob: 1.7, delay: -0.2 },
  Video: { blink: 4.1, bob: 1.5, delay: -0.9 },
  Publisher: { blink: 5.9, bob: 1.8, delay: -1.4 },
};
