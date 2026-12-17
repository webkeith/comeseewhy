import { BackSide, BufferAttribute, FrontSide, Group, Mesh, MeshStandardMaterial, type Texture } from "three";
import { PAGE, PAGE_TOP, parchmentRipple, spineArch } from "./bookShape";
import { sheetGeometry } from "./activePages";

export function createTurningPage() {
  const group = new Group();
  group.name = "TurningPage";
  group.visible = false;

  const frontGeometry = sheetGeometry("right", () => PAGE_TOP);
  const backGeometry = frontGeometry.clone();
  const backUv = backGeometry.getAttribute("uv") as BufferAttribute;
  for (let i = 0; i < backUv.count; i++) backUv.setX(i, 1 - backUv.getX(i));
  backGeometry.setAttribute("position", frontGeometry.getAttribute("position"));
  backGeometry.setAttribute("normal", frontGeometry.getAttribute("normal"));

  const frontMaterial = new MeshStandardMaterial({ roughness: 0.92, side: FrontSide, alphaTest: 0.5 });
  const backMaterial = new MeshStandardMaterial({ roughness: 0.92, side: BackSide, alphaTest: 0.5 });
  const front = new Mesh(frontGeometry, frontMaterial);
  const back = new Mesh(backGeometry, backMaterial);
  front.castShadow = back.castShadow = true;
  front.receiveShadow = back.receiveShadow = true;
  group.add(front, back);

  const n = PAGE.segments;
  const position = frontGeometry.getAttribute("position") as BufferAttribute;

  const pose = (p: number) => {
    const lift = Math.sin(Math.PI * p);
    const theta = Math.PI * p;
    for (let j = 0; j <= n; j++) {
      const v = j / n;
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const k = j * (n + 1) + i;
        const r = u * PAGE.width;
        const angle = theta - 0.62 * lift * u * (1 - 0.35 * u) + 0.1 * lift * (v - 0.5) * u;
        const rest = (spineArch(u) + parchmentRipple(u, v, 7.7)) * (1 - lift);
        position.setXYZ(k, r * Math.cos(angle), PAGE_TOP + 0.034 + r * Math.sin(angle) + rest * Math.abs(Math.cos(angle)), (v - 0.5) * PAGE.height);
      }
    }
    position.needsUpdate = true;
    frontGeometry.computeVertexNormals();
    frontGeometry.computeBoundingSphere();
    backGeometry.boundingSphere = frontGeometry.boundingSphere;
  };

  return {
    group,
    pose,
    setTextures(frontMap: Texture, backMap: Texture) {
      frontMaterial.map = frontMap;
      backMaterial.map = backMap;
      frontMaterial.needsUpdate = backMaterial.needsUpdate = true;
    },
    dispose() {
      frontGeometry.dispose();
      backGeometry.dispose();
      frontMaterial.dispose();
      backMaterial.dispose();
    },
  };
}
