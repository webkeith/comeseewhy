import { DoubleSide, Mesh, MeshStandardMaterial, PlaneGeometry } from "three";
import { BLOCK, COVER, PAGE, pageHeight } from "./bookLayout";

export function createRibbonMarker(): { mesh: Mesh; dispose: () => void } {
  const length = PAGE.depth + 0.34;
  const geometry = new PlaneGeometry(0.022, length, 3, 48);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.getAttribute("position");
  const pageEnd = PAGE.depth / 2;
  const floor = -BLOCK.thickness - COVER.thickness - 0.004;
  for (let i = 0; i < position.count; i++) {
    const across = position.getX(i);
    const z = position.getZ(i) + 0.17;
    const u = 0.045 + across;
    let y = pageHeight(u, z / PAGE.depth + 0.5) + 0.011;
    let x = u + Math.sin(z * 2.2) * 0.008;
    if (z > pageEnd) {
      const t = Math.min((z - pageEnd) / 0.12, 1);
      y = y + (floor - y) * (t * t * (3 - 2 * t));
      x += (z - pageEnd) * 0.22;
    }
    position.setXYZ(i, x, y, z);
  }
  geometry.computeVertexNormals();
  const material = new MeshStandardMaterial({ color: "#3b634d", roughness: 0.78, side: DoubleSide });
  const mesh = new Mesh(geometry, material);
  mesh.name = "RibbonMarker";
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return {
    mesh,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
