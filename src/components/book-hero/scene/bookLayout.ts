export const PAGE = { width: 1, depth: 1.4, texWidth: 1024, texHeight: 1434, texScale: 2 };
export const BLOCK = { thickness: 0.075, fan: 0.022 };
export const COVER = { overhang: 0.05, thickness: 0.036 };

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function pageCurve(u: number, amplitude = 0.21): number {
  const t = clamp01(u);
  return amplitude * Math.pow(t, 0.55) * Math.pow(1 - t, 1.3);
}

export function pageHeight(u: number, v: number, amplitude = 0.21): number {
  const curl = 0.022 * smooth(0.72, 1, u) * smooth(0.7, 1, v);
  const sag = 0.004 * Math.sin(Math.PI * clamp01(v)) * smooth(0.2, 0.9, u);
  return pageCurve(u, amplitude) + curl - sag;
}

export type PageAnchor = { id: string; px: number; py: number; pw: number; ph: number };

export function pagePointToLocal(px: number, py: number): [number, number, number] {
  const u = px / PAGE.texWidth;
  const v = py / PAGE.texHeight;
  return [u * PAGE.width, pageHeight(u, v) + 0.003, (v - 0.5) * PAGE.depth];
}

