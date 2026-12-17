import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshStandardMaterial, type Texture } from "three";
import { PAGE, restingHeight } from "./bookShape";

type Side = "left" | "right";

export function sheetGeometry(side: Side, height: (u: number, v: number) => number): BufferGeometry {
  const n = PAGE.segments;
  const sign = side === "left" ? -1 : 1;
  const positions = new Float32Array((n + 1) * (n + 1) * 3);
  const uvs = new Float32Array((n + 1) * (n + 1) * 2);
  const index: number[] = [];
  for (let j = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const v = j / n;
      const k = j * (n + 1) + i;
      positions[k * 3] = sign * u * PAGE.width;
      positions[k * 3 + 1] = height(u, v);
      positions[k * 3 + 2] = (v - 0.5) * PAGE.height;
      uvs[k * 2] = side === "left" ? 1 - u : u;
      uvs[k * 2 + 1] = 1 - v;
      if (i < n && j < n) {
        const a = k;
        const b = k + 1;
        const c = k + n + 1;
        const d = c + 1;
        if (side === "right") index.push(a, c, b, b, c, d);
        else index.push(a, b, c, b, d, c);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

export function pageMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({ roughness: 0.92, metalness: 0, side: DoubleSide, alphaTest: 0.5 });
}

export function createActivePages() {
  const make = (side: Side, seed: number) => {
    const mesh = new Mesh(sheetGeometry(side, (u, v) => restingHeight(u, v, seed)), pageMaterial());
    mesh.name = side === "left" ? "ActivePage_Left" : "ActivePage_Right";
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  const left = make("left", 1.3);
  const right = make("right", 4.1);
  const set = (mesh: Mesh, texture: Texture) => {
    const material = mesh.material as MeshStandardMaterial;
    if (material.map === texture) return;
    material.map = texture;
    material.needsUpdate = true;
  };

  return {
    left,
    right,
    setLeft: (texture: Texture) => set(left, texture),
    setRight: (texture: Texture) => set(right, texture),
    dispose() {
      for (const mesh of [left, right]) {
        mesh.geometry.dispose();
        (mesh.material as MeshStandardMaterial).dispose();
      }
    },
  };
}
