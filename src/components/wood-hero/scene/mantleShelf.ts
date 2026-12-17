import { BoxGeometry, Mesh, MeshStandardMaterial, RepeatWrapping, type Texture } from "three";

export const SHELF = { width: 3.34, height: 0.34, depth: 0.4, top: -1.0, centerX: 0.125 };

export function createMantleShelf(shelfMap: Texture) {
  shelfMap.offset.set(0.02, 0.08);
  shelfMap.repeat.set(0.96, 0.84);
  const topMap = shelfMap.clone();
  topMap.wrapS = topMap.wrapT = RepeatWrapping;
  topMap.offset.set(0.05, 0.55);
  topMap.repeat.set(0.9, 0.36);
  topMap.needsUpdate = true;
  const endMap = shelfMap.clone();
  endMap.offset.set(0.3, 0.1);
  endMap.repeat.set(0.16, 0.8);
  endMap.needsUpdate = true;

  const front = new MeshStandardMaterial({ map: shelfMap, bumpMap: shelfMap, bumpScale: 2.2, roughness: 0.92, metalness: 0 });
  const top = new MeshStandardMaterial({ map: topMap, bumpMap: topMap, bumpScale: 1.6, color: "#d9c7ae", roughness: 0.9, metalness: 0 });
  const end = new MeshStandardMaterial({ map: endMap, color: "#b9a488", roughness: 0.95, metalness: 0 });
  const geometry = new BoxGeometry(SHELF.width, SHELF.height, SHELF.depth);
  const mesh = new Mesh(geometry, [end, end, top, top, front, front]);
  mesh.name = "MantleShelf";
  mesh.position.set(SHELF.centerX, SHELF.top - SHELF.height / 2, SHELF.depth / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return {
    mesh,
    dispose() {
      geometry.dispose();
      for (const material of [front, top, end]) material.dispose();
      topMap.dispose();
      endMap.dispose();
    },
  };
}
