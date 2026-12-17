import { Mesh, PlaneGeometry, ShadowMaterial } from "three";

export function createTableShadowCatcher() {
  const geometry = new PlaneGeometry(9, 9);
  const material = new ShadowMaterial({ color: "#070d17", opacity: 0.34 });
  const mesh = new Mesh(geometry, material);
  mesh.name = "TableShadowCatcher";
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;

  return {
    mesh,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
