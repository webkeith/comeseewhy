import { BufferAttribute, BufferGeometry, Color, Points, ShaderMaterial, Vector2 } from "three";
import { dawnPalette } from "./palette";

const vertexShader = /* glsl */ `
  attribute vec3 aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uOrigin;
  uniform vec2 uSpread;
  varying float vAlpha;

  void main() {
    float speed = 0.012 + aSeed.z * 0.018;
    float life = fract(aSeed.y + uTime * speed);
    vec3 p = vec3(
      uOrigin.x + (aSeed.x - 0.5) * uSpread.x + sin(uTime * 0.2 + aSeed.y * 6.2831) * 0.04,
      uOrigin.y + life * uSpread.y,
      0.0
    );
    vAlpha = smoothstep(0.0, 0.2, life) * (1.0 - smoothstep(0.65, 1.0, life));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (2.0 + aSeed.z * 2.5) * uPixelRatio;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float soft = 1.0 - smoothstep(0.15, 0.5, d);
    gl_FragColor = vec4(uColor, soft * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

export type DriftingMotes = {
  points: Points;
  update: (time: number, origin: { x: number; y: number }, spreadX: number, dawn: number) => void;
  setPixelRatio: (ratio: number) => void;
  dispose: () => void;
};

export function createDriftingMotes(count: number): DriftingMotes {
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seeds[i * 3] = Math.random();
    seeds[i * 3 + 1] = Math.random();
    seeds[i * 3 + 2] = Math.random();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 3));

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uOrigin: { value: new Vector2(0, -0.5) },
      uSpread: { value: new Vector2(1.6, 0.9) },
      uColor: { value: new Color(dawnPalette.mote) },
      uOpacity: { value: 0 },
    },
  });

  const points = new Points(geometry, material);
  points.name = "DriftingMotes";
  points.frustumCulled = false;
  points.renderOrder = 20;

  return {
    points,
    update(time, origin, spreadX, dawn) {
      material.uniforms.uTime.value = time;
      material.uniforms.uOrigin.value.set(origin.x, origin.y);
      material.uniforms.uSpread.value.set(spreadX, 0.9);
      material.uniforms.uOpacity.value = 0.55 * dawn;
    },
    setPixelRatio(ratio) {
      material.uniforms.uPixelRatio.value = ratio;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
