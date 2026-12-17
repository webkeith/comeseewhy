import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Points, PointsMaterial, SRGBColorSpace, type Vector3 } from "three";

const COUNT = 46;
const seeded = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function moteSprite() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, "rgba(255, 236, 190, 1)");
    glow.addColorStop(0.25, "rgba(255, 224, 163, 0.55)");
    glow.addColorStop(1, "rgba(255, 224, 163, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, 64, 64);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createWallDust(around: Vector3) {
  const base = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const angle = seeded(i, 1) * Math.PI * 2;
    const reach = 0.25 + seeded(i, 2) * 1.25;
    base[i * 3] = around.x + Math.cos(angle) * reach * 1.1;
    base[i * 3 + 1] = around.y + 0.1 + Math.sin(angle) * reach * 0.8;
    base[i * 3 + 2] = around.z + 0.1 + seeded(i, 4) * 0.7;
  }
  const geometry = new BufferGeometry();
  const position = new BufferAttribute(base.slice(), 3);
  geometry.setAttribute("position", position);
  const sprite = moteSprite();
  const material = new PointsMaterial({ map: sprite, color: "#ffe0a3", size: 0.03, sizeAttenuation: true, transparent: true, opacity: 0.4, blending: AdditiveBlending, depthWrite: false });
  const points = new Points(geometry, material);
  points.name = "WallDust";
  points.renderOrder = 6;

  return {
    points,
    update(time: number) {
      for (let i = 0; i < COUNT; i++) {
        const drift = time * (0.03 + seeded(i, 5) * 0.04) + seeded(i, 6) * 6.28;
        position.setXYZ(i, base[i * 3] + Math.sin(drift) * 0.09, base[i * 3 + 1] + Math.sin(drift * 0.7 + i) * 0.08, base[i * 3 + 2] + Math.cos(drift * 0.9) * 0.06);
      }
      position.needsUpdate = true;
    },
    setLevel(level: number) {
      material.opacity = 0.4 * level;
      points.visible = level > 0.02;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      sprite.dispose();
    },
  };
}
