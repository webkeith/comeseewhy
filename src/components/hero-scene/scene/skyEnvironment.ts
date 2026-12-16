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
    gl_FragColor = vec4(col + dither(gl_FragCoord.xy) * 1.5, 1.0);
    #include <colorspace_fragment>
  }
`;

export type SkyEnvironment = {
  mesh: Mesh;
  update: (dawn: number) => void;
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
    },
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = "SkyEnvironment";
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  return {
    mesh,
    update(dawn) {
      material.uniforms.uDawn.value = dawn;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
