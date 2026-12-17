import { BoxGeometry, Group, Mesh, MeshStandardMaterial, type Texture } from "three";
import { COVER, PAGE } from "./bookShape";

export function createLeatherCover(leatherMap: Texture) {
  const group = new Group();
  group.name = "CoverGroup";
  const material = new MeshStandardMaterial({ map: leatherMap, color: "#e9d6c2", roughness: 0.97, metalness: 0 });
  const boardWidth = PAGE.width + COVER.overhangX;
  const boardDepth = PAGE.height + COVER.overhangZ * 2;
  const board = new BoxGeometry(boardWidth, COVER.thickness, boardDepth, 1, 1, 1);
  const spine = new BoxGeometry(COVER.spine, COVER.thickness * 1.5, boardDepth, 1, 1, 1);

  const left = new Mesh(board, material);
  left.name = "Cover_Left";
  left.position.set(-(boardWidth / 2 + COVER.spine / 2 - 0.02), COVER.thickness / 2, 0);
  const right = new Mesh(board, material);
  right.name = "Cover_Right";
  right.position.set(boardWidth / 2 + COVER.spine / 2 - 0.02, COVER.thickness / 2, 0);
  const back = new Mesh(spine, material);
  back.name = "Cover_Spine";
  back.position.set(0, COVER.thickness * 0.75, 0);

  for (const mesh of [left, right, back]) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  }
  group.add(left, right, back);

  return {
    group,
    dispose() {
      board.dispose();
      spine.dispose();
      material.dispose();
    },
  };
}
