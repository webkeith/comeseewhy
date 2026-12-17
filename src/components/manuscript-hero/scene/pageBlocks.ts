import { BoxGeometry, BufferAttribute, Color, Group, Mesh, MeshStandardMaterial, type Texture } from "three";
import { BLOCK, COVER, PAGE, hash, spineArch } from "./bookShape";

const LAYERS = 16;
const INSET = 0.012;

function deckledBlock(side: "left" | "right"): BoxGeometry {
  const sign = side === "left" ? -1 : 1;
  const width = PAGE.width - INSET;
  const depth = PAGE.height - INSET * 2;
  const geometry = new BoxGeometry(width, BLOCK.thickness, depth, 36, LAYERS, 44);
  const position = geometry.getAttribute("position") as BufferAttribute;
  const colors = new Float32Array(position.count * 3);
  const clean = new Color("#f1e6cc");
  const stained = new Color("#a98857");
  const tint = new Color();

  for (let i = 0; i < position.count; i++) {
    const bx = position.getX(i) + width / 2;
    const by = position.getY(i) + BLOCK.thickness / 2;
    const bz = position.getZ(i);
    const u = bx / width;
    const layer = Math.round((by / BLOCK.thickness) * LAYERS);
    const onOuter = u > 0.999;
    const onEnd = Math.abs(bz) > depth / 2 - 1e-4;

    let x = bx;
    let z = bz;
    if (onOuter) {
      const along = Math.round((bz / depth + 0.5) * 44);
      x += (hash(layer, 3.1, sign) - 0.5) * 0.016 + (hash(layer, along, sign) - 0.5) * 0.007 + 0.004 * Math.sin(along * 0.6 + layer);
    }
    if (onEnd) {
      const along = Math.round(u * 36);
      const push = (hash(layer, 9.7, sign + Math.sign(bz)) - 0.5) * 0.014 + (hash(layer, along, 5 + Math.sign(bz)) - 0.5) * 0.006;
      z += Math.sign(bz) * push;
    }
    const y = COVER.thickness + by + spineArch(Math.min(1, x / PAGE.width)) * (by / BLOCK.thickness) * 0.96;
    position.setXYZ(i, sign * x, y, z);

    const corner = Math.pow(u, 3) * Math.pow(Math.abs(bz) / (depth / 2), 3);
    const foot = Math.max(0, bz / (depth / 2)) ** 4 * 0.22;
    const gutter = Math.pow(1 - u, 6) * Math.max(0, -bz / (depth / 2)) * 0.7;
    const sheet = (hash(layer, 1.7, sign) - 0.5) * 0.16;
    tint.copy(clean).lerp(stained, Math.min(1, Math.max(0, corner * 0.55 + foot + gutter + sheet + 0.04)));
    colors[i * 3] = tint.r;
    colors[i * 3 + 1] = tint.g;
    colors[i * 3 + 2] = tint.b;
  }

  position.needsUpdate = true;
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function createPageBlocks(edgeMap: Texture) {
  const group = new Group();
  group.name = "PageBlocks";
  const material = new MeshStandardMaterial({ map: edgeMap, vertexColors: true, roughness: 0.96, metalness: 0 });
  const blocks = (["left", "right"] as const).map((side) => {
    const mesh = new Mesh(deckledBlock(side), material);
    mesh.name = side === "left" ? "PageBlock_Left" : "PageBlock_Right";
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  });
  group.add(...blocks);

  return {
    group,
    dispose() {
      blocks.forEach((mesh) => mesh.geometry.dispose());
      material.dispose();
    },
  };
}
