import { Color, Mesh, PlaneGeometry, ShaderMaterial } from "three";
import { dawnPalette } from "./palette";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform float uDawn;
  uniform float uNight;
  varying vec2 vUv;

  float dither(vec2 co) {
    return (fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  }

  void main() {
    float y = vUv.y;
    vec3 col = mix(uHorizon, uMid, smoothstep(0.08, 0.5, y));
    col = mix(col, uTop, smoothstep(0.45, 0.95, y));
    vec3 cool = mix(col, vec3(0.93, 0.92, 0.9), 0.35);
    col = mix(cool, col, uDawn);
    vec3 nightTop = vec3(0.035, 0.06, 0.12);
    vec3 nightLow = vec3(0.22, 0.24, 0.32);
    vec3 night = mix(nightLow, nightTop, smoothstep(0.05, 0.9, y));
    col = mix(col, night, uNight);
    gl_FragColor = vec4(col + dither(gl_FragCoord.xy) * 1.5, 1.0);
    #include <colorspace_fragment>
  }
`;

export type SkyEnvironment = {
  mesh: Mesh;
  update: (dawn: number, night?: number) => void;
  dispose: () => void;
};

export function createSkyEnvironment(): SkyEnvironment {
  const geometry = new PlaneGeometry(2, 2);
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTop: { value: new Color(dawnPalette.skyTop) },
      uMid: { value: new Color(dawnPalette.skyMid) },
      uHorizon: { value: new Color(dawnPalette.skyHorizon) },
      uDawn: { value: 0 },
      uNight: { value: 0 },
    },
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = "SkyEnvironment";
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  return {
    mesh,
    update(dawn, night = 0) {
      material.uniforms.uDawn.value = dawn;
      material.uniforms.uNight.value = night;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
