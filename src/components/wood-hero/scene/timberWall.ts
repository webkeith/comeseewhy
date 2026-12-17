import { Mesh, MeshStandardMaterial, PlaneGeometry, type Texture } from "three";

export const WALL = { width: 64, height: 40, tileWidth: 6.2 };

export function createTimberWall(timberMap: Texture, reliefMap: Texture) {
  const tileHeight = WALL.tileWidth * (756 / 1344);
  for (const map of [timberMap, reliefMap]) map.repeat.set(WALL.width / WALL.tileWidth, WALL.height / tileHeight);
  const geometry = new PlaneGeometry(WALL.width, WALL.height);
  const material = new MeshStandardMaterial({ map: timberMap, bumpMap: reliefMap, bumpScale: 1.6, roughness: 0.94, metalness: 0 });
  const mesh = new Mesh(geometry, material);
  mesh.name = "TimberWall";
  mesh.receiveShadow = true;

  return {
    mesh,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
