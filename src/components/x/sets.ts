import type { Frame, Spot, Stop } from "./pilot";

// The art direction. Every place is in the pixels of that scene's still picture.

/** A bank of cloud: which strip, how deep, where its tallest top sits, and how light it is. */
export type Bank = {
  strip: 0 | 1 | 2; z: number; top: number;
  /** How much higher it stands on the right. */
  lift?: number;
  /** Light on the left and on the right. */
  tone: [number, number];
  /** Pixels a second, and where in the strip it starts. */
  drift: number; from: number;
};

export type SceneSet = {
  frame: Frame;
  moon: { at: [number, number]; size: number };
  banks: Bank[];
  /** Fade into the page at the top and bottom. */
  fade?: [number, number];
  line?: number; dot?: number; head?: number; stretch?: number;
  /** Where lightning can strike, left and right edges. */
  bolts?: [number, number][];
  /** Darkens him behind the headline. */
  shade?: number;
  /** Where he looks in the still pictures: once it's fixed, and while it's crashing. */
  gaze: [Way, Way];
  /** Always red-eyed, whatever the state of the page. */
  stern?: boolean;
};

type Way = [number, number, number];

export type SceneName = "hero" | "face" | "band" | "contact";

export const sets: Record<SceneName, SceneSet> = {
  hero: {
    frame: { width: 2200, height: 1500 },
    moon: { at: [1640, 420], size: 560 }, head: 1.25, shade: 0.72,
    gaze: [[-0.8, -0.24, 0.55], [-0.6, -0.2, 0.78]],
    bolts: [[1960, 2160], [1000, 1240]],
    banks: [
      { strip: 0, z: 110, top: 950, lift: 370, tone: [0.3, 0.8], drift: 4, from: 300 },
      { strip: 1, z: 80, top: 990, lift: 430, tone: [0.24, 0.62], drift: 7, from: 1500 },
      { strip: 1, z: 44, top: 1000, lift: 190, tone: [0.18, 0.5], drift: 12, from: 400 },
      { strip: 1, z: 25.5, top: 1040, lift: 180, tone: [0.13, 0.4], drift: 18, from: 1900 },
      { strip: 2, z: 15, top: 1120, lift: 120, tone: [0.08, 0.2], drift: 28, from: 700 },
    ],
  },
  face: {
    frame: { width: 2720, height: 640 },
    moon: { at: [700, 220], size: 460 }, head: 1.25, stretch: 1, line: 6.6, dot: 8,
    gaze: [[-0.95, -0.06, 0.3], [-0.78, 0, 0.62]],
    bolts: [[420, 620], [880, 1060]],
    banks: [
      { strip: 0, z: 60, top: 400, tone: [0.55, 0.5], drift: 14, from: 200 },
      { strip: 1, z: 30, top: 500, tone: [0.3, 0.26], drift: 30, from: 900 },
    ],
  },
  band: {
    frame: { width: 2200, height: 900 },
    moon: { at: [1500, 330], size: 520 }, head: 1.3, stretch: 1.75, fade: [0, 220],
    gaze: [[0.9, 0.12, 0.42], [0.9, 0.12, 0.42]],
    banks: [
      { strip: 0, z: 110, top: 450, tone: [0.4, 0.75], drift: 5, from: 900 },
      { strip: 1, z: 62, top: 560, lift: 40, tone: [0.3, 0.5], drift: 9, from: 200 },
      { strip: 1, z: 26, top: 660, lift: 20, tone: [0.24, 0.4], drift: 17, from: 1300 },
      { strip: 2, z: 19, top: 730, tone: [0.14, 0.26], drift: 26, from: 1500 },
    ],
  },
  contact: {
    frame: { width: 2200, height: 1240 },
    moon: { at: [1500, 380], size: 520 }, head: 1.25, stretch: 1.5, line: 5, fade: [260, 0], stern: true,
    gaze: [[-0.36, -0.18, 0.93], [-0.36, -0.18, 0.93]],
    banks: [
      { strip: 0, z: 110, top: 930, lift: 410, tone: [0.24, 0.75], drift: 4, from: 1100 },
      { strip: 1, z: 60, top: 960, lift: 280, tone: [0.16, 0.5], drift: 8, from: 700 },
      { strip: 1, z: 24, top: 980, lift: 180, tone: [0.13, 0.42], drift: 14, from: 100 },
      { strip: 2, z: 10, top: 1020, lift: 110, tone: [0.08, 0.24], drift: 22, from: 300 },
    ],
  },
};

export const perch = {
  calm: [[1830, 330, 5.4], [2300, 260, 6.6], [2900, 330, 8.5], [3300, 600, 11]] as Spot[],
  angry: [[1800, 262, 6.4], [2300, 130, 7.6], [2900, 200, 9.5], [3300, 600, 12]] as Spot[],
  coil: [2100, 900] as [number, number],
};

/* ---------- Flights ---------- */

const line = (more: Omit<Stop, "at" | "speed">, ...spots: [number, number, number, number][]): Stop[] =>
  spots.map(([x, y, z, speed]) => ({ at: [x, y, z], speed, ...more }));

const round = { coil: [1650, 620] as [number, number] };

/** Winds in from the distance and rears up beside the name, as in the still picture. */
const coil = (angry: boolean): Stop[] => {
  const k = angry ? 1 : 0.55;
  return [
    ...line({}, [2800, -100, 78, 60]),
    ...line(round, [2200, 240, 72, 52 * k], [2000, 100, 64, 46 * k], [1700, 60, 57, 42 * k], [1360, 90, 50, 38 * k], [1100, 220, 44, 34 * k], [1010, 460, 38, 32 * k],
      [1130, 690, 33, 30 * k], [1380, 830, 29.5, 28 * k], [1700, 860, 27, 26 * k], [1980, 730, 25, 23 * k], [2070, 490, 22.5, 19 * k], [1960, 300, 20, 14 * k]),
    { at: [1770, 285, 18], speed: 9 * k, ...round, gaze: "home" },
    { at: [1640, 400, 16.5], speed: 4, ...round, gaze: "home", hold: angry ? 6 : 10, opening: true },
  ];
};

/** Plunges into the clouds and tears round the sky. */
const dive = (): Stop[] => [
  ...line({ jaw: 0.35 }, [1450, 650, 14, 24], [1160, 940, 15.5, 38]),
  ...line({ wave: 0.5, jaw: 0.15 }, [760, 800, 19, 42], [430, 430, 27, 44], [760, 150, 38, 46], [1300, 330, 44, 46], [1750, 640, 36, 44], [2050, 420, 27, 42]),
  ...line({ wave: 0.4, jaw: 0.5 }, [1800, 180, 22, 38], [1350, 420, 18, 34], [1000, 800, 20, 40]),
  ...line({ wave: 0.6, jaw: 0.1 }, [1300, 1050, 30, 46], [1900, 900, 45, 50], [2700, 300, 60, 58]),
];

/** Turns, comes straight at the glass, and is gone. */
const lunge = (): Stop[] => [
  ...line({ wave: 0.8 }, [2350, 60, 92, 58], [1800, 200, 96, 34]),
  ...line({ wave: 0.5, gaze: "reader", jaw: 0.08 }, [1520, 330, 72, 36], [1580, 420, 40, 42], [1680, 440, 20, 28]),
  { at: [1850, 500, 10.4], speed: 5, gaze: "loom", jaw: 0.54, hold: 1.8 },
  ...line({ jaw: 0.3 }, [900, 640, 8, 26], [-900, 800, 10, 48]),
  ...line({}, [-1700, -200, 30, 80], [500, -1500, 66, 96], [2700, -600, 84, 90]),
];

/** Slips off through the clouds. */
const drift = (): Stop[] => [
  ...line({ wave: 0.3 }, [1470, 560, 18, 7], [1230, 800, 21, 8]),
  ...line({ wave: 0.7 }, [960, 700, 26, 9], [900, 430, 31, 9], [1200, 300, 36, 9], [1560, 480, 38, 9], [1850, 700, 36, 9], [2200, 560, 38, 11], [2800, 300, 44, 18]),
];

/** Small and slow, across the moon. */
const far = (): Stop[] => [
  ...line({ wave: 1.2 }, [2700, 60, 90, 44], [2250, 250, 78, 15]),
  ...line({ wave: 1.7 }, [1900, 420, 74, 9], [1600, 340, 72, 8.5], [1300, 430, 72, 8.5], [900, 330, 74, 9.5], [450, 420, 76, 11], [-100, 300, 80, 16]),
  ...line({}, [-600, 0, 85, 50], [300, -1200, 88, 90], [2600, -700, 88, 90]),
];

/** What he does behind the name while a case is crashing, and once it's fixed. */
export function heroFlight(reader: { failing: boolean; gentle: boolean }) {
  // People who ask for less motion only meet him up close when they press Crash it.
  const round = () => reader.failing ? [() => coil(true), dive, ...(reader.gentle ? [] : [lunge])] : [() => coil(false), drift, far];
  let queue = round();
  return {
    plan() {
      if (!queue.length) queue = round();
      return queue.shift()!();
    },
    /** A fresh crash sends him diving, then straight at the reader. */
    crash() {
      queue = [lunge];
      return dive();
    },
    /** After a fix he comes home to doze, or drifts off if he is already there. */
    fix(home: boolean) {
      queue = home ? [far] : [drift, far];
      return home ? drift() : coil(false);
    },
  };
}

/** Between Work and Projects: once close, over the panels, then once far off by the moon. */
export function bandFlight() {
  let close = false;
  return () => {
    close = !close;
    return close ? [
      ...line({}, [-1100, 300, 52, 90], [-160, 420, 44, 13]),
      ...line({ wave: 0.15 }, [80, 560, 41, 6.5], [270, 560, 39, 6], [430, 420, 37, 6], [600, 290, 35, 6], [800, 320, 33, 6], [980, 480, 31, 6], [1190, 600, 29, 6], [1420, 560, 27, 6]),
      { at: [1600, 420, 25] as Spot, speed: 5.5, gaze: "home" as const, jaw: 0.1 },
      { at: [1720, 330, 24] as Spot, speed: 5.5, gaze: "home" as const, jaw: 0.1, opening: true },
      ...line({ wave: 0.2, jaw: 0.05 }, [1930, 300, 24, 6], [2250, 430, 26, 8], [2750, 520, 31, 18], [3400, 300, 48, 60]),
    ] : [
      ...line({ wave: 1 }, [2900, 100, 82, 80], [2300, 330, 74, 13]),
      ...line({ wave: 1.4 }, [1900, 390, 70, 8.5], [1500, 300, 68, 8], [1100, 400, 68, 8], [700, 330, 70, 8.5], [200, 420, 74, 11], [-500, 300, 80, 50]),
    ];
  };
}

/** At the foot of the page he coils round the moon and looks at you. */
export const contactFlight = (): Stop[] => [
  { at: [2300, 60, 62], speed: 40 },
  ...line({ coil: [1600, 1000] }, [1800, 160, 54, 30], [1480, 150, 46, 30], [1180, 290, 39, 30], [1080, 560, 33, 30], [1300, 800, 28, 30], [1700, 860, 25, 30], [2020, 740, 22, 30], [2090, 470, 19, 20], [1930, 290, 16, 12]),
  { at: [1710, 360, 14], speed: 6, coil: [1600, 1000], gaze: "home" },
  { at: [1580, 520, 12.5], speed: 4, coil: [1600, 1000], gaze: "home", jaw: 0.05, hold: Infinity, opening: true },
  // Never reached. They only steer the curve he is resting on.
  ...line({}, [1450, 680, 11.5, 4], [1300, 760, 11, 4], [1100, 800, 11, 4]),
];
