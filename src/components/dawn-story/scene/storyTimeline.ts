const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export type StoryState = {
  night: number;
  dawn: number;
  stars: number;
  sun: { x: number; y: number };
  lift: number;
  path: number;
  motes: number;
};

export const chapterStops = [0, 0.5, 1];

export function storyTimeline(progress: number, aspect: number): StoryState {
  const p = clamp01(progress);
  const rise = smooth(0.05, 0.75, p);
  return {
    night: 1 - smooth(0, 0.45, p),
    dawn: 0.15 + 0.85 * smooth(0.15, 0.7, p),
    stars: 1 - smooth(0.08, 0.42, p),
    sun: { x: aspect * (0.5 - 0.12 * rise), y: -0.62 + 0.5 * rise },
    lift: smooth(0, 1, p),
    path: smooth(0.62, 0.95, p),
    motes: smooth(0.35, 0.8, p),
  };
}
