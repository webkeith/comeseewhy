import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, PointsMaterial, Vector3, type Texture } from "three";
import { hash } from "./bookShape";

const COUNT = 90;

export function createDustMotes(sprite: Texture, origin: Vector3, target: Vector3) {
  const axis = target.clone().sub(origin);
  const reach = axis.length();
  axis.normalize();
  const side = new Vector3().crossVectors(axis, new Vector3(0, 1, 0)).normalize();
  const up = new Vector3().crossVectors(side, axis).normalize();

  const base = new Float32Array(COUNT * 3);
  const point = new Vector3();
  for (let i = 0; i < COUNT; i++) {
    const along = 0.3 + hash(i, 1) * 0.68;
    const radius = (0.15 + hash(i, 2) * 0.85) * (0.35 + along * 1.05);
    const angle = hash(i, 3) * Math.PI * 2;
    point
      .copy(origin)
      .addScaledVector(axis, along * reach)
      .addScaledVector(side, Math.cos(angle) * radius)
      .addScaledVector(up, Math.sin(angle) * radius * 0.7);
    base[i * 3] = point.x;
    base[i * 3 + 1] = Math.max(0.18, point.y);
    base[i * 3 + 2] = point.z;
  }
  const geometry = new BufferGeometry();
  const position = new BufferAttribute(base.slice(), 3);
  geometry.setAttribute("position", position);
  const material = new PointsMaterial({ map: sprite, color: "#ffe0a3", size: 0.036, sizeAttenuation: true, transparent: true, opacity: 0.6, blending: AdditiveBlending, depthWrite: false });
  const points = new Points(geometry, material);
  points.name = "DustMotes";
  points.renderOrder = 6;

  return {
    points,
    update(time: number) {
      for (let i = 0; i < COUNT; i++) {
        const drift = time * (0.035 + hash(i, 4) * 0.04) + hash(i, 5) * 6.28;
        position.setXYZ(i, base[i * 3] + Math.sin(drift) * 0.12, base[i * 3 + 1] + Math.sin(drift * 0.7 + i) * 0.08, base[i * 3 + 2] + Math.cos(drift * 0.9) * 0.1);
      }
      position.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
