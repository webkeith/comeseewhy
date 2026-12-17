import { Mesh, MeshStandardMaterial, PlaneGeometry, type Texture } from "three";

export const TABLE = { width: 44, far: -1.02, near: 9, plankTile: 2.7 };

export function createOakTabletop(oakMap: Texture) {
  const depth = TABLE.near - TABLE.far;
  oakMap.repeat.set(TABLE.width / TABLE.plankTile, depth / TABLE.plankTile);
  const geometry = new PlaneGeometry(TABLE.width, depth);
  const material = new MeshStandardMaterial({ map: oakMap, roughness: 0.91, metalness: 0.02 });
  const mesh = new Mesh(geometry, material);
  mesh.name = "OakTabletop";
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0, (TABLE.near + TABLE.far) / 2);
  mesh.receiveShadow = true;

  return {
    mesh,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
