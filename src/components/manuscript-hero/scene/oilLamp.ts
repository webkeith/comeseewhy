import {
  AdditiveBlending,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PointLight,
  RepeatWrapping,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
} from "three";
import { hash } from "./bookShape";

export const LAMP = { height: 0.735, radius: 0.235, flameHeight: 0.262, lightIntensity: 3.4 };

const profile = (points: [number, number][]) => points.map(([r, y]) => new Vector2(r, y));
const path = (points: [number, number, number][]) => new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)));

const radialTexture = (stops: [number, string][], squash = 1) => {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    context.translate(64, 64);
    context.scale(squash, 1);
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 64);
    for (const [at, color] of stops) gradient.addColorStop(at, color);
    context.fillStyle = gradient;
    context.fillRect(-64 / squash, -64, 128 / squash, 128);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
};

const weatheredSteelTexture = () => {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#5b5644";
    context.fillRect(0, 0, size, size);
    const blot = (count: number, colors: string[], min: number, max: number, alpha: number, seed: number) => {
      for (let i = 0; i < count; i++) {
        const x = hash(i, seed) * size;
        const y = hash(i, seed + 1) * size;
        const radius = min + hash(i, seed + 2) * (max - min);
        const color = colors[Math.floor(hash(i, seed + 3) * colors.length)];
        for (const dx of [-size, 0, size]) {
          for (const dy of [-size, 0, size]) {
            const gradient = context.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, radius);
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, "rgba(0,0,0,0)");
            context.globalAlpha = alpha * (0.5 + hash(i, seed + 4) * 0.5);
            context.fillStyle = gradient;
            context.fillRect(x + dx - radius, y + dy - radius, radius * 2, radius * 2);
          }
        }
      }
    };
    blot(46, ["#6f6a52", "#4a4a3c", "#66604a"], 18, 60, 0.55, 3);
    blot(70, ["#8a4a26", "#7a3d1f", "#9a5a2e", "#5e2f1a"], 6, 30, 0.6, 11);
    blot(120, ["#a3602f", "#3a2a1c", "#2c2a22"], 1.5, 7, 0.7, 23);
    blot(26, ["#2a2820", "#33301f"], 14, 44, 0.45, 37);
    context.globalAlpha = 1;
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
};

export function createOilLamp(options: { metalColor?: string; glowSize?: number; glowOpacity?: number } = {}) {
  const glowOpacity = options.glowOpacity ?? 1;
  const group = new Group();
  group.name = "OilLamp";
  const geometries: BufferGeometry[] = [];
  const keep = <T extends BufferGeometry>(geometry: T) => {
    geometries.push(geometry);
    return geometry;
  };

  const steelMap = weatheredSteelTexture();
  const steel = new MeshStandardMaterial({ map: steelMap, color: options.metalColor ?? "#6f695f", roughness: 0.9, metalness: 0.3, emissive: "#4a2408", emissiveIntensity: 0 });
  const wire = new MeshStandardMaterial({ color: "#4a3b2a", roughness: 0.8, metalness: 0.4, emissive: "#4a2408", emissiveIntensity: 0 });
  const brass = new MeshStandardMaterial({ color: "#7d6836", roughness: 0.5, metalness: 0.6 });
  const soot = new MeshBasicMaterial({ color: "#0d0b08" });
  const glass = new MeshStandardMaterial({
    color: "#fff3dc",
    roughness: 0.06,
    metalness: 0,
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
    side: DoubleSide,
    emissive: "#ffb45a",
    emissiveIntensity: 0,
  });

  const add = (name: string, geometry: BufferGeometry, material: MeshStandardMaterial | MeshBasicMaterial, shadow = true) => {
    const mesh = new Mesh(keep(geometry), material);
    mesh.name = name;
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    group.add(mesh);
    return mesh;
  };

  add(
    "Lantern_FuelTank",
    new LatheGeometry(
      profile([
        [0, 0],
        [0.186, 0],
        [0.194, 0.008],
        [0.194, 0.022],
        [0.181, 0.03],
        [0.178, 0.085],
        [0.184, 0.092],
        [0.176, 0.104],
        [0.13, 0.128],
        [0.082, 0.14],
        [0.072, 0.15],
        [0, 0.15],
      ]),
      48,
    ),
    steel,
  );

  const cap = add("Lantern_FillerCap", new CylinderGeometry(0.03, 0.033, 0.022, 20), brass);
  cap.position.set(-0.062, 0.128, 0.118);
  cap.rotation.set(0.42, 0, 0.2);
  const capGrip = add("Lantern_FillerCapGrip", new TorusGeometry(0.031, 0.004, 6, 20), brass);
  capGrip.position.copy(cap.position).add(new Vector3(0.002, 0.008, 0.004));
  capGrip.rotation.set(Math.PI / 2 + 0.42, 0, 0);

  add(
    "Lantern_Burner",
    new LatheGeometry(
      profile([
        [0.072, 0.148],
        [0.076, 0.185],
        [0.1, 0.19],
        [0.104, 0.2],
        [0.07, 0.206],
        [0.05, 0.224],
        [0.022, 0.238],
        [0, 0.24],
      ]),
      36,
    ),
    steel,
  );

  const stem = add("Lantern_WickStem", new CylinderGeometry(0.005, 0.005, 0.12, 8), wire);
  stem.rotation.set(0, 0, Math.PI / 2);
  stem.rotation.y = -0.75;
  stem.position.set(0.085, 0.176, 0.08);
  const knob = add("Lantern_WickKnob", new CylinderGeometry(0.02, 0.02, 0.008, 14), brass);
  knob.rotation.copy(stem.rotation);
  knob.position.set(0.128, 0.176, 0.12);

  const globe = add(
    "Lantern_GlassGlobe",
    new LatheGeometry(
      profile([
        [0.082, 0.205],
        [0.108, 0.24],
        [0.124, 0.29],
        [0.126, 0.335],
        [0.114, 0.385],
        [0.09, 0.42],
        [0.074, 0.44],
      ]),
      44,
    ),
    glass,
    false,
  );
  globe.renderOrder = 2;

  const guardA = add("Lantern_GlobeGuard_A", new TorusGeometry(0.131, 0.0038, 6, 48), wire);
  guardA.position.y = 0.31;
  guardA.rotation.set(Math.PI / 2 + 0.34, 0.1, 0);
  const guardB = add("Lantern_GlobeGuard_B", new TorusGeometry(0.131, 0.0038, 6, 48), wire);
  guardB.position.y = 0.31;
  guardB.rotation.set(Math.PI / 2 - 0.34, -0.1, 0);

  add(
    "Lantern_Chimney",
    new LatheGeometry(
      profile([
        [0.07, 0.436],
        [0.106, 0.444],
        [0.108, 0.456],
        [0.082, 0.468],
        [0.079, 0.535],
        [0.118, 0.552],
        [0.122, 0.566],
        [0.108, 0.578],
        [0.104, 0.612],
        [0.07, 0.622],
        [0.062, 0.63],
      ]),
      44,
    ),
    steel,
  );
  add("Lantern_VentGap", new CylinderGeometry(0.058, 0.058, 0.034, 20), soot, false).position.y = 0.642;
  add(
    "Lantern_Hood",
    new LatheGeometry(
      profile([
        [0.058, 0.655],
        [0.108, 0.658],
        [0.112, 0.666],
        [0.07, 0.682],
        [0.03, 0.69],
        [0, 0.691],
      ]),
      40,
    ),
    steel,
  );
  for (const angle of [0.5, 1.55, 2.6, 3.65, 4.7, 5.75]) {
    const post = add("Lantern_HoodPost", new CylinderGeometry(0.008, 0.008, 0.036, 6), steel);
    post.position.set(Math.cos(angle) * 0.06, 0.642, Math.sin(angle) * 0.06);
  }

  const holeGeometry = keep(new SphereGeometry(0.0075, 8, 6));
  const holes = new InstancedMesh(holeGeometry, soot, 34);
  holes.name = "Lantern_VentHoles";
  const matrix = new Matrix4();
  let hole = 0;
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    matrix.makeTranslation(Math.cos(angle) * 0.0795, 0.498, Math.sin(angle) * 0.0795);
    holes.setMatrixAt(hole++, matrix);
  }
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2;
    matrix.makeTranslation(Math.cos(angle) * 0.1045, 0.598, Math.sin(angle) * 0.1045);
    holes.setMatrixAt(hole++, matrix);
  }
  group.add(holes);

  for (const side of [-1, 1]) {
    add(
      side < 0 ? "Lantern_AirTube_Left" : "Lantern_AirTube_Right",
      new TubeGeometry(
        path([
          [side * 0.14, 0.11, 0],
          [side * 0.19, 0.15, 0],
          [side * 0.218, 0.24, 0],
          [side * 0.218, 0.46, 0],
          [side * 0.2, 0.535, 0],
          [side * 0.15, 0.572, 0],
          [side * 0.1, 0.578, 0],
        ]),
        40,
        0.019,
        10,
      ),
      steel,
    );
    const pivot = add("Lantern_BailPivot", new TorusGeometry(0.014, 0.004, 6, 14), wire);
    pivot.position.set(side * 0.226, 0.535, 0);
    pivot.rotation.y = Math.PI / 2;
    const clip = add("Lantern_GuardClip", new CylinderGeometry(0.004, 0.004, 0.09, 6), wire);
    clip.rotation.z = Math.PI / 2;
    clip.position.set(side * 0.172, 0.31, 0);
  }

  add(
    "Lantern_BailHandle",
    new TubeGeometry(
      path([
        [-0.228, 0.535, 0],
        [-0.262, 0.44, -0.06],
        [-0.25, 0.3, -0.19],
        [-0.14, 0.2, -0.3],
        [0, 0.17, -0.335],
        [0.14, 0.2, -0.3],
        [0.25, 0.3, -0.19],
        [0.262, 0.44, -0.06],
        [0.228, 0.535, 0],
      ]),
      64,
      0.0042,
      6,
    ),
    wire,
  );

  const ring = add("Lantern_HangingRing", new TorusGeometry(0.03, 0.0042, 6, 24), wire);
  ring.position.y = 0.708;
  ring.scale.y = 1.25;

  const wick = add("Lantern_Wick", new SphereGeometry(0.011, 10, 8), soot, false);
  wick.position.y = 0.242;

  const flameMap = radialTexture(
    [
      [0, "rgba(255,250,225,1)"],
      [0.28, "rgba(255,214,130,0.95)"],
      [0.62, "rgba(255,150,50,0.4)"],
      [1, "rgba(255,120,30,0)"],
    ],
    0.5,
  );
  const flameMaterial = new SpriteMaterial({ map: flameMap, blending: AdditiveBlending, depthWrite: false, transparent: true });
  const flame = new Sprite(flameMaterial);
  flame.name = "Lantern_Flame";
  flame.position.y = LAMP.flameHeight + 0.04;
  flame.renderOrder = 3;

  const glowMap = radialTexture([
    [0, "rgba(255,190,100,0.5)"],
    [0.35, "rgba(255,160,70,0.18)"],
    [1, "rgba(255,140,50,0)"],
  ]);
  const glowMaterial = new SpriteMaterial({ map: glowMap, blending: AdditiveBlending, depthWrite: false, depthTest: false, transparent: true });
  const glow = new Sprite(glowMaterial);
  glow.name = "Lantern_Glow";
  glow.position.y = LAMP.flameHeight + 0.06;
  glow.scale.setScalar(options.glowSize ?? 1.1);
  glow.renderOrder = 4;

  const light = new PointLight("#ffb261", LAMP.lightIntensity, 7, 1.7);
  light.name = "Lantern_FlameLight";
  light.position.y = LAMP.flameHeight + 0.07;

  group.add(flame, glow, light);

  const top = new Vector3();
  const foot = new Vector3();

  return {
    group,
    setLevel(level: number, flicker: number) {
      const lit = level * flicker;
      light.intensity = LAMP.lightIntensity * lit;
      flameMaterial.opacity = level;
      flame.visible = level > 0.01;
      flame.scale.set(0.07 * (0.9 + 0.1 * flicker), 0.13 * (0.55 + 0.45 * level) * flicker, 1);
      glowMaterial.opacity = glowOpacity * level * (0.85 + 0.15 * flicker);
      glow.visible = level > 0.01;
      glass.emissiveIntensity = 0.28 * lit;
      steel.emissiveIntensity = 0.12 * lit;
      wire.emissiveIntensity = 0.5 * lit;
    },
    bounds() {
      top.set(0, LAMP.height, 0).applyMatrix4(group.matrixWorld);
      foot.set(0, 0, 0).applyMatrix4(group.matrixWorld);
      return { top, foot, radius: LAMP.radius * group.scale.x };
    },
    dispose() {
      for (const geometry of geometries) geometry.dispose();
      for (const material of [steel, wire, brass, soot, glass, flameMaterial, glowMaterial]) material.dispose();
      steelMap.dispose();
      flameMap.dispose();
      glowMap.dispose();
      holes.dispose();
      light.dispose();
    },
  };
}
