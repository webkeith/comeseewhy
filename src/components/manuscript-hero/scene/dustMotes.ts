import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, PointsMaterial, type Texture } from "three";
import { hash } from "./bookShape";

const COUNT = 64;

export function createDustMotes(sprite: Texture) {
  const base = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    base[i * 3] = (hash(i, 1) - 0.5) * 3.4;
    base[i * 3 + 1] = 0.25 + hash(i, 2) * 1.7;
    base[i * 3 + 2] = (hash(i, 3) - 0.5) * 2.6;
  }
  const geometry = new BufferGeometry();
  const position = new BufferAttribute(base.slice(), 3);
  geometry.setAttribute("position", position);
  const material = new PointsMaterial({ map: sprite, color: "#ffe0a3", size: 0.034, sizeAttenuation: true, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false });
  const points = new Points(geometry, material);
  points.name = "DustMotes";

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
