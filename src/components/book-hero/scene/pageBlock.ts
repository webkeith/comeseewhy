import { CanvasTexture, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, RepeatWrapping, Shape, SRGBColorSpace } from "three";
import { BLOCK, PAGE, pageCurve } from "./bookLayout";

function stripeTexture(axis: "u" | "v"): CanvasTexture {
  const canvas = document.createElement("canvas");
  const long = 256;
  canvas.width = axis === "u" ? long : 8;
  canvas.height = axis === "u" ? 8 : long;
  const ctx = canvas.getContext("2d")!;
  let seed = 3;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < long; i++) {
    const tone = i % 3 === 0 ? 150 + rand() * 30 : 205 + rand() * 34;
    ctx.fillStyle = `rgb(${tone},${tone * 0.9},${tone * 0.72})`;
    if (axis === "u") ctx.fillRect(i, 0, 1, 8);
    else ctx.fillRect(0, i, 8, 1);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  if (axis === "u") texture.repeat.set(9, 1);
  else texture.repeat.set(1, 9);
  return texture;
}

export function createPageBlock(): { group: Group; dispose: () => void } {
  const group = new Group();
  group.name = "PageBlock";
  const { thickness, fan } = BLOCK;
  const shape = new Shape();
  shape.moveTo(0, -thickness);
  shape.lineTo(0, 0);
  for (let i = 1; i <= 32; i++) {
    const u = i / 32;
    shape.lineTo(u * PAGE.width, pageCurve(u) - 0.004);
  }
  shape.lineTo(PAGE.width - fan, -thickness);
  shape.closePath();

  const geometry = new ExtrudeGeometry(shape, { depth: PAGE.depth - 0.012, bevelEnabled: false, curveSegments: 1 });
  geometry.translate(0, 0, -(PAGE.depth - 0.012) / 2);
  const capTexture = stripeTexture("v");
  const sideTexture = stripeTexture("u");
  const caps = new MeshStandardMaterial({ map: capTexture, roughness: 0.95, side: DoubleSide });
  const sides = new MeshStandardMaterial({ map: sideTexture, roughness: 0.95, side: DoubleSide });

  for (const dir of [1, -1]) {
    const mesh = new Mesh(geometry, [caps, sides]);
    mesh.scale.x = dir;
    mesh.name = dir === 1 ? "PageBlockRight" : "PageBlockLeft";
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return {
    group,
    dispose() {
      geometry.dispose();
      caps.dispose();
      sides.dispose();
      capTexture.dispose();
      sideTexture.dispose();
    },
  };
}
