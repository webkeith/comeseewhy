import { CanvasTexture, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, SRGBColorSpace } from "three";
import { BLOCK, COVER, PAGE } from "./bookLayout";

function leatherTextures(width: number, depth: number) {
  const w = 1024;
  const h = Math.round((w * depth) / width);
  const color = document.createElement("canvas");
  const bump = document.createElement("canvas");
  color.width = bump.width = w;
  color.height = bump.height = h;
  const c = color.getContext("2d")!;
  const b = bump.getContext("2d")!;
  let seed = 19;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  c.fillStyle = "#2a211b";
  c.fillRect(0, 0, w, h);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1 + rand() * 3.5;
    const dark = rand() > 0.5;
    c.fillStyle = dark ? `rgba(18,10,6,${0.1 + rand() * 0.2})` : `rgba(104,84,66,${0.04 + rand() * 0.09})`;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    b.fillStyle = dark ? "rgba(0,0,0,0.25)" : "rgba(255,255,255,0.2)";
    b.beginPath();
    b.arc(x, y, r, 0, Math.PI * 2);
    b.fill();
  }
  const wear = c.createLinearGradient(0, 0, w, 0);
  wear.addColorStop(0, "rgba(140,112,84,0.3)");
  wear.addColorStop(0.04, "rgba(150,104,66,0)");
  wear.addColorStop(0.96, "rgba(150,104,66,0)");
  wear.addColorStop(1, "rgba(140,112,84,0.3)");
  c.fillStyle = wear;
  c.fillRect(0, 0, w, h);
  const inset = 16;
  c.strokeStyle = "rgba(214,170,88,0.85)";
  c.lineWidth = 2.5;
  c.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
  c.strokeStyle = "rgba(214,170,88,0.45)";
  c.lineWidth = 1;
  c.strokeRect(inset + 7, inset + 7, w - (inset + 7) * 2, h - (inset + 7) * 2);
  b.strokeStyle = "rgba(0,0,0,0.6)";
  b.lineWidth = 3;
  b.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
  const colorTexture = new CanvasTexture(color);
  colorTexture.colorSpace = SRGBColorSpace;
  return { colorTexture, bumpTexture: new CanvasTexture(bump) };
}

export function createBookCover(): { group: Group; dispose: () => void } {
  const group = new Group();
  group.name = "BookCover";
  const width = PAGE.width * 2 + COVER.overhang * 2;
  const depth = PAGE.depth + COVER.overhang * 2;
  const radius = 0.03;
  const hw = width / 2;
  const hd = depth / 2;

  const shape = new Shape();
  shape.moveTo(-hw + radius, -hd);
  shape.lineTo(hw - radius, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + radius);
  shape.lineTo(hw, hd - radius);
  shape.quadraticCurveTo(hw, hd, hw - radius, hd);
  shape.lineTo(-hw + radius, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - radius);
  shape.lineTo(-hw, -hd + radius);
  shape.quadraticCurveTo(-hw, -hd, -hw + radius, -hd);

  const bevel = 0.007;
  const geometry = new ExtrudeGeometry(shape, { depth: COVER.thickness - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8 });
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + hw) / width, (uv.getY(i) + hd) / depth);
  geometry.rotateX(Math.PI / 2);
  const { colorTexture, bumpTexture } = leatherTextures(width, depth);
  const leather = new MeshStandardMaterial({ map: colorTexture, bumpMap: bumpTexture, bumpScale: 1.4, roughness: 0.78, metalness: 0 });
  const board = new Mesh(geometry, leather);
  board.name = "CoverBoard";
  board.position.y = -BLOCK.thickness - 0.002;
  board.castShadow = true;
  board.receiveShadow = true;
  group.add(board);

  const endGeometry = new PlaneGeometry(PAGE.width * 2 + 0.03, PAGE.depth + 0.03);
  endGeometry.rotateX(-Math.PI / 2);
  const endpaperMaterial = new MeshStandardMaterial({ color: "#cdb78c", roughness: 0.95 });
  const endpaper = new Mesh(endGeometry, endpaperMaterial);
  endpaper.name = "Endpaper";
  endpaper.position.y = -BLOCK.thickness - 0.0005;
  endpaper.receiveShadow = true;
  group.add(endpaper);

  return {
    group,
    dispose() {
      geometry.dispose();
      endGeometry.dispose();
      leather.dispose();
      endpaperMaterial.dispose();
      colorTexture.dispose();
      bumpTexture.dispose();
    },
  };
}
