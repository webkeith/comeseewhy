import { DoubleSide, Mesh, MeshStandardMaterial, PlaneGeometry, type Texture } from "three";
import { PAGE, pageHeight } from "./bookLayout";

type Options = { side: "left" | "right"; map: Texture; bumpMap: Texture; amplitude?: number; lift?: number; overhang?: number; name?: string };

export function createPageSurface({ side, map, bumpMap, amplitude = 0.21, lift = 0, overhang = 0, name }: Options): Mesh {
  const width = PAGE.width + overhang;
  const geometry = new PlaneGeometry(width, PAGE.depth, 56, 18);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(side === "right" ? width / 2 : -width / 2, 0, 0);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const u = Math.abs(position.getX(i)) / width;
    const v = position.getZ(i) / PAGE.depth + 0.5;
    position.setY(i, pageHeight(u, v, amplitude) + lift);
  }
  geometry.computeVertexNormals();
  const material = new MeshStandardMaterial({ map, bumpMap, bumpScale: 0.6, roughness: 0.92, metalness: 0, side: DoubleSide });
  const mesh = new Mesh(geometry, material);
  mesh.name = name ?? (side === "right" ? "PageRight" : "PageLeft");
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
