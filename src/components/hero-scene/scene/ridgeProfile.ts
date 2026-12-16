export type RidgeLayer = {
  baseline: number;
  amplitude: number;
  waves: ReadonlyArray<readonly [frequency: number, weight: number, phase: number]>;
  parallax: number;
};

export const SCENE_HALF_WIDTH = 3.2;
export const SCENE_FLOOR = -1.25;

export const ridgeLayers: ReadonlyArray<RidgeLayer> = [
  { baseline: -0.34, amplitude: 0.13, waves: [[0.7, 1, 0.4], [1.9, 0.35, 2.1], [4.3, 0.08, 0.9]], parallax: 0.006 },
  { baseline: -0.48, amplitude: 0.14, waves: [[0.95, 1, 1.7], [2.4, 0.3, 0.3], [5.1, 0.07, 2.6]], parallax: 0.012 },
  { baseline: -0.62, amplitude: 0.12, waves: [[1.2, 1, 3.1], [2.9, 0.28, 1.2], [6.2, 0.06, 0.2]], parallax: 0.02 },
  { baseline: -0.8, amplitude: 0.1, waves: [[0.8, 1, 5.2], [2.2, 0.4, 2.8], [5.6, 0.08, 1.4]], parallax: 0.032 },
];

export function ridgeHeight(layer: RidgeLayer, x: number): number {
  let sum = 0;
  let norm = 0;
  for (const [frequency, weight, phase] of layer.waves) {
    sum += Math.sin(x * frequency + phase) * weight;
    norm += weight;
  }
  return layer.baseline + (sum / norm) * layer.amplitude;
}

export function sampleRidge(layer: RidgeLayer, segments: number, halfWidth = SCENE_HALF_WIDTH): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  for (let i = 0; i <= segments; i++) {
    const x = -halfWidth + (i / segments) * halfWidth * 2;
    points.push([x, ridgeHeight(layer, x)]);
  }
  return points;
}

export const sunPath = {
  x: 0.62,
  startY: -0.42,
  endY: -0.16,
  drift: 0.05,
};
