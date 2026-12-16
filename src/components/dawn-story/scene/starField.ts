import { BufferAttribute, BufferGeometry, Points, ShaderMaterial } from "three";

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vTwinkle;
  void main() {
    vTwinkle = 0.75 + 0.25 * sin(uTime * 0.6 + aPhase);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = (1.0 - smoothstep(0.1, 0.5, d)) * vTwinkle * uOpacity;
    gl_FragColor = vec4(vec3(1.0, 0.96, 0.88), a);
    #include <colorspace_fragment>
  }
`;

export type StarField = {
  points: Points;
  update: (time: number, visibility: number) => void;
  setPixelRatio: (ratio: number) => void;
  dispose: () => void;
};

export function createStarField(count: number, halfWidth = 3.2): StarField {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() * 2 - 1) * halfWidth;
    positions[i * 3 + 1] = -0.1 + Math.pow(rand(), 0.7) * 1.15;
    positions[i * 3 + 2] = 0;
    sizes[i] = 1 + rand() * 2.2;
    phases[i] = rand() * Math.PI * 2;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new BufferAttribute(phases, 1));

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uOpacity: { value: 1 } },
  });

  const points = new Points(geometry, material);
  points.name = "StarField";
  points.frustumCulled = false;
  points.renderOrder = -8;

  return {
    points,
    update(time, visibility) {
      material.uniforms.uTime.value = time;
      material.uniforms.uOpacity.value = visibility;
      points.visible = visibility > 0.01;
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
