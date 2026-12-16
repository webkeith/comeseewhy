import { BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial } from "three";

const vertexShader = /* glsl */ `
  attribute vec2 aPath;
  varying vec2 vPath;
  void main() {
    vPath = aPath;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uReveal;
  uniform float uTime;
  varying vec2 vPath;
  void main() {
    float along = vPath.x;
    float across = abs(vPath.y);
    float edge = 1.0 - smoothstep(0.35, 1.0, across);
    float drawn = 1.0 - smoothstep(uReveal - 0.08, uReveal, along);
    float shimmer = 0.88 + 0.12 * sin(along * 26.0 - uTime * 0.8);
    float fadeFar = mix(1.0, 0.45, along);
    float a = edge * drawn * shimmer * fadeFar * 0.75;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;

export type LightPath = {
  mesh: Mesh;
  update: (reveal: number, time: number, target: { x: number; y: number }) => void;
  dispose: () => void;
};

const SEGMENTS = 48;

function buildGeometry(): BufferGeometry {
  const positions = new Float32Array((SEGMENTS + 1) * 2 * 3);
  const path = new Float32Array((SEGMENTS + 1) * 2 * 2);
  const indices: number[] = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    path.set([i / SEGMENTS, -1], i * 4);
    path.set([i / SEGMENTS, 1], i * 4 + 2);
    if (i < SEGMENTS) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aPath", new BufferAttribute(path, 2));
  geometry.setIndex(indices);
  return geometry;
}

export function createLightPath(): LightPath {
  const geometry = buildGeometry();
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: { uColor: { value: new Color("#f0c27a") }, uReveal: { value: 0 }, uTime: { value: 0 } },
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = "LightPath";
  mesh.frustumCulled = false;
  mesh.renderOrder = 15;

  const position = geometry.getAttribute("position") as BufferAttribute;

  const layout = (target: { x: number; y: number }) => {
    const start = { x: target.x - 0.9, y: -1.05 };
    const control = { x: target.x - 0.55, y: -0.55 };
    for (let i = 0; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;
      const inv = 1 - t;
      const x = inv * inv * start.x + 2 * inv * t * control.x + t * t * target.x;
      const y = inv * inv * start.y + 2 * inv * t * control.y + t * t * (target.y - 0.06);
      const half = 0.16 * Math.pow(1 - t, 1.4) + 0.006;
      position.setXYZ(i * 2, x - half, y, 0);
      position.setXYZ(i * 2 + 1, x + half, y, 0);
    }
    position.needsUpdate = true;
  };

  return {
    mesh,
    update(reveal, time, target) {
      layout(target);
      material.uniforms.uReveal.value = reveal * 1.08;
      material.uniforms.uTime.value = time;
      mesh.visible = reveal > 0.01;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
