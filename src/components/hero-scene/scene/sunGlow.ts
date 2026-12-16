import { Color, Mesh, NormalBlending, PlaneGeometry, ShaderMaterial } from "three";
import { dawnPalette } from "./palette";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uGlow;
  uniform float uIntensity;
  varying vec2 vUv;

  float dither(vec2 co) {
    return (fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  }

  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float core = 1.0 - smoothstep(0.035, 0.06, d);
    float halo = pow(max(1.0 - d, 0.0), 2.4);
    float ring = smoothstep(0.06, 0.09, d) * (1.0 - smoothstep(0.09, 0.2, d));
    vec3 col = mix(uGlow, uCore, core);
    float alpha = clamp(halo * 0.62 + ring * 0.12 + core, 0.0, 1.0);
    gl_FragColor = vec4(col, clamp(alpha * uIntensity + dither(gl_FragCoord.xy) * 2.0, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

export type SunGlow = {
  mesh: Mesh;
  update: (position: { x: number; y: number }, dawn: number, time: number) => void;
  dispose: () => void;
};

export function createSunGlow(): SunGlow {
  const geometry = new PlaneGeometry(2.6, 2.6);
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: NormalBlending,
    uniforms: {
      uCore: { value: new Color(dawnPalette.sunCore) },
      uGlow: { value: new Color(dawnPalette.sunGlow) },
      uIntensity: { value: 0 },
    },
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = "SunGlow";
  mesh.renderOrder = -5;

  return {
    mesh,
    update(position, dawn, time) {
      mesh.position.set(position.x, position.y, 0);
      const breath = 1 + Math.sin(time * 0.5) * 0.025;
      mesh.scale.setScalar(breath);
      material.uniforms.uIntensity.value = 0.35 + dawn * 0.65;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
