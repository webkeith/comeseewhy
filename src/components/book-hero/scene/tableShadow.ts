import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShadowMaterial } from "three";
import { BLOCK, COVER, PAGE } from "./bookLayout";

export function createTableShadow(): { group: Group; dispose: () => void } {
  const group = new Group();
  group.name = "TableShadow";
  const y = -BLOCK.thickness - COVER.thickness - 0.006;

  const catcherGeometry = new PlaneGeometry(7, 7);
  catcherGeometry.rotateX(-Math.PI / 2);
  const catcherMaterial = new ShadowMaterial({ opacity: 0.5 });
  const catcher = new Mesh(catcherGeometry, catcherMaterial);
  catcher.name = "ShadowCatcher";
  catcher.position.y = y;
  catcher.receiveShadow = true;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 60, 128, 128, 128);
  g.addColorStop(0, "rgba(0,0,0,0.75)");
  g.addColorStop(0.55, "rgba(0,0,0,0.42)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new CanvasTexture(canvas);
  const contactGeometry = new PlaneGeometry(PAGE.width * 2 + 0.7, PAGE.depth + 0.6);
  contactGeometry.rotateX(-Math.PI / 2);
  const contactMaterial = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const contact = new Mesh(contactGeometry, contactMaterial);
  contact.name = "ContactShadow";
  contact.position.y = y + 0.001;
  contact.renderOrder = -1;

  group.add(catcher, contact);
  return {
    group,
    dispose() {
      catcherGeometry.dispose();
      catcherMaterial.dispose();
      contactGeometry.dispose();
      contactMaterial.dispose();
      texture.dispose();
    },
  };
}
