import { dawnPalette } from "./scene/palette";
import { SCENE_FLOOR, ridgeLayers, sampleRidge, sunPath } from "./scene/ridgeProfile";

const VIEW_HALF_WIDTH = 1.6;
const SCALE = 500;
const toX = (x: number) => ((x + VIEW_HALF_WIDTH) * SCALE).toFixed(1);
const toY = (y: number) => ((1 - y) * SCALE).toFixed(1);

function ridgePath(index: number): string {
  const points = sampleRidge(ridgeLayers[index], 64, 2.4);
  const top = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${toX(x)} ${toY(y)}`).join(" ");
  const [lastX] = points[points.length - 1];
  const [firstX] = points[0];
  return `${top} L${toX(lastX)} ${toY(SCENE_FLOOR)} L${toX(firstX)} ${toY(SCENE_FLOOR)} Z`;
}

export function HeroFallbackArt({ className }: { className?: string }) {
  const sunX = toX(VIEW_HALF_WIDTH * sunPath.x - sunPath.drift);
  const sunY = toY(sunPath.endY);

  return (
    <svg
      className={className}
      viewBox={`0 0 ${VIEW_HALF_WIDTH * 2 * SCALE} ${2 * SCALE}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="csw-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.05" stopColor={dawnPalette.skyTop} />
          <stop offset="0.5" stopColor={dawnPalette.skyMid} />
          <stop offset="0.85" stopColor={dawnPalette.skyHorizon} />
        </linearGradient>
        <radialGradient id="csw-sun" cx={sunX} cy={sunY} r="650" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={dawnPalette.sunCore} stopOpacity="1" />
          <stop offset="0.05" stopColor={dawnPalette.sunCore} stopOpacity="0.95" />
          <stop offset="0.09" stopColor={dawnPalette.sunGlow} stopOpacity="0.5" />
          <stop offset="0.45" stopColor={dawnPalette.sunGlow} stopOpacity="0.16" />
          <stop offset="1" stopColor={dawnPalette.sunGlow} stopOpacity="0" />
        </radialGradient>
        {dawnPalette.ridges.map((ridge, i) => (
          <linearGradient key={i} id={`csw-ridge-${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={ridge.top} />
            <stop offset="0.5" stopColor={ridge.bottom} />
          </linearGradient>
        ))}
      </defs>
      <rect width="100%" height="100%" fill="url(#csw-sky)" />
      <rect width="100%" height="100%" fill="url(#csw-sun)" />
      {ridgeLayers.map((_, i) => (
        <path key={i} d={ridgePath(i)} fill={`url(#csw-ridge-${i})`} />
      ))}
    </svg>
  );
}
