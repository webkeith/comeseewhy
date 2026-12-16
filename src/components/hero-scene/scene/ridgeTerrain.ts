import { BufferAttribute, BufferGeometry, Color, Group, Mesh, ShaderMaterial } from "three";
import { dawnPalette } from "./palette";
import { SCENE_FLOOR, ridgeLayers, sampleRidge } from "./ridgeProfile";

const vertexShader = /* glsl */ `
  attribute float aDown;
  varying float vDown;
  varying float vX;
  void main() {
    vDown = aDown;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vX = world.x;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uBottom;
  uniform vec3 uRim;
  uniform vec3 uHaze;
  uniform float uSunX;
  uniform float uDawn;
  uniform float uRimStrength;
  uniform float uHazeAmount;
  uniform float uNight;
  varying float vDown;
  varying float vX;

  void main() {
    vec3 col = mix(uTop, uBottom, smoothstep(0.0, 0.45, vDown));
    float edge = exp(-vDown * 38.0);
    float reach = exp(-pow((vX - uSunX) * 0.85, 2.0));
    col = mix(col, uRim, edge * reach * uRimStrength * uDawn);
    col = mix(col, uHaze, uHazeAmount * (1.0 - smoothstep(0.0, 0.35, vDown)) * (0.6 + 0.4 * uDawn));
    col = mix(col, col * vec3(0.32, 0.36, 0.48), uNight);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

type RidgeMesh = { mesh: Mesh; material: ShaderMaterial; parallax: number };

export type RidgeTerrain = {
  group: Group;
  update: (sunX: number, dawn: number, time: number, options?: { lift?: number; night?: number }) => void;
  dispose: () => void;
};

function buildRidgeGeometry(points: Array<[number, number]>): BufferGeometry {
  const count = points.length;
  const positions = new Float32Array(count * 2 * 3);
  const down = new Float32Array(count * 2);
  const indices: number[] = [];

  points.forEach(([x, y], i) => {
    positions.set([x, y, 0], i * 6);
    positions.set([x, SCENE_FLOOR, 0], i * 6 + 3);
    down[i * 2] = 0;
    down[i * 2 + 1] = y - SCENE_FLOOR;
    if (i < count - 1) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aDown", new BufferAttribute(down, 1));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

export function createRidgeTerrain(segments: number): RidgeTerrain {
  const group = new Group();
  group.name = "RidgeTerrain";
  const haze = new Color(dawnPalette.skyHorizon);
  const rim = new Color(dawnPalette.rim);

  const ridges: RidgeMesh[] = ridgeLayers.map((layer, index) => {
    const colors = dawnPalette.ridges[index];
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTop: { value: new Color(colors.top) },
        uBottom: { value: new Color(colors.bottom) },
        uRim: { value: rim },
        uHaze: { value: haze },
        uSunX: { value: 0 },
        uDawn: { value: 0 },
        uRimStrength: { value: [0.55, 0.5, 0.42, 0.3][index] },
        uHazeAmount: { value: [0.3, 0.22, 0.12, 0.04][index] },
        uNight: { value: 0 },
      },
    });
    const mesh = new Mesh(buildRidgeGeometry(sampleRidge(layer, segments)), material);
    mesh.name = `Ridge_${index}`;
    mesh.renderOrder = index;
    group.add(mesh);
    return { mesh, material, parallax: layer.parallax };
  });

  return {
    group,
    update(sunX, dawn, time, options = {}) {
      const { lift = 0, night = 0 } = options;
      for (const ridge of ridges) {
        ridge.mesh.position.x = Math.sin(time * 0.045) * ridge.parallax * 4;
        ridge.mesh.position.y = -lift * ridge.parallax * 5;
        ridge.material.uniforms.uNight.value = night;
        ridge.material.uniforms.uSunX.value = sunX;
        ridge.material.uniforms.uDawn.value = dawn;
      }
    },
    dispose() {
      for (const ridge of ridges) {
        ridge.mesh.geometry.dispose();
        ridge.material.dispose();
      }
    },
  };
}
