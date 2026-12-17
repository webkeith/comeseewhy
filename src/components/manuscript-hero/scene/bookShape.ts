export const PAGE = { width: 1, height: 1.333, segments: 48 };
export const COVER = { thickness: 0.036, overhangX: 0.06, overhangZ: 0.05, spine: 0.11 };
export const BLOCK = { thickness: 0.085 };
export const PAGE_TOP = COVER.thickness + BLOCK.thickness;

export const hash = (a: number, b = 0, c = 0): number => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453123;
  return s - Math.floor(s);
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const spineArch = (u: number): number => 0.17 * Math.pow(u, 0.55) * Math.pow(1 - u, 1.1);

export const parchmentRipple = (u: number, v: number, seed: number): number => {
  const waves = 0.0065 * Math.sin(u * 8.5 + v * 4.6 + seed) + 0.004 * Math.sin(u * 17 - v * 11.5 + seed * 1.7) + 0.0022 * Math.sin(u * 31 + v * 23 + seed * 2.3);
  const curl = 0.03 * smooth(0.78, 1, u) * smooth(0.72, 1, Math.abs(v * 2 - 1));
  return waves * smooth(0, 0.18, u) + curl;
};

export const restingHeight = (u: number, v: number, seed: number): number => PAGE_TOP + 0.018 + spineArch(u) + parchmentRipple(u, v, seed);
