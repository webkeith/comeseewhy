export type QualityProfile = {
  tier: "low" | "standard";
  maxPixelRatio: number;
  ridgeSegments: number;
  moteCount: number;
  frameInterval: number;
  antialias: boolean;
};

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export function shouldSkipScene(): boolean {
  if (typeof window === "undefined") return true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const nav = navigator as NavigatorWithHints;
  if (nav.connection?.saveData) return true;
  return false;
}

export function detectQuality(): QualityProfile {
  const nav = navigator as NavigatorWithHints;
  const narrow = window.matchMedia("(max-width: 899px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const lowCores = (nav.hardwareConcurrency ?? 8) <= 4;
  const lowMemory = (nav.deviceMemory ?? 8) <= 4;
  const low = narrow || coarse || lowCores || lowMemory;

  return low
    ? { tier: "low", maxPixelRatio: 1.25, ridgeSegments: 72, moteCount: 18, frameInterval: 1000 / 24, antialias: false }
    : { tier: "standard", maxPixelRatio: 1.75, ridgeSegments: 160, moteCount: 40, frameInterval: 1000 / 30, antialias: true };
}
