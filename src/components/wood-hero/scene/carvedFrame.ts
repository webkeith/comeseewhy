import { ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Path, PlaneGeometry, Shape, type Texture } from "three";

export const FRAME = { width: 2.4, height: 2.4 * (778 / 956), depth: 0.12, relief: 0.07 };
export const OPENING = { left: 0.163, right: 0.162, top: 0.2, bottom: 0.202 };

export function createCarvedFrame(frameMap: Texture, reliefMap: Texture) {
  const group = new Group();
  group.name = "CarvedFrame";
  const { width, height, depth } = FRAME;

  const faceGeometry = new PlaneGeometry(width, height, 220, 180);
  const faceMaterial = new MeshStandardMaterial({
    map: frameMap,
    alphaTest: 0.5,
    displacementMap: reliefMap,
    displacementScale: FRAME.relief,
    bumpMap: reliefMap,
    bumpScale: 2.4,
    roughness: 0.52,
    metalness: 0.38,
  });
  const face = new Mesh(faceGeometry, faceMaterial);
  face.name = "Frame_CarvedFace";
  face.position.z = depth;
  face.castShadow = true;
  face.receiveShadow = true;

  const inset = 0.035;
  const outer = new Shape();
  outer.moveTo(-width / 2 + inset, -height / 2 + inset);
  outer.lineTo(width / 2 - inset, -height / 2 + inset);
  outer.lineTo(width / 2 - inset, height / 2 - inset);
  outer.lineTo(-width / 2 + inset, height / 2 - inset);
  outer.closePath();
  const hole = new Path();
  const left = -width / 2 + width * OPENING.left + 0.02;
  const right = width / 2 - width * OPENING.right - 0.02;
  const top = height / 2 - height * OPENING.top - 0.02;
  const bottom = -height / 2 + height * OPENING.bottom + 0.02;
  hole.moveTo(left, bottom);
  hole.lineTo(left, top);
  hole.lineTo(right, top);
  hole.lineTo(right, bottom);
  hole.closePath();
  outer.holes.push(hole);
  const bodyGeometry = new ExtrudeGeometry(outer, { depth: depth - 0.004, bevelEnabled: false });
  const bodyMaterial = new MeshStandardMaterial({ color: "#3a2814", roughness: 0.8, metalness: 0.15 });
  const body = new Mesh(bodyGeometry, bodyMaterial);
  body.name = "Frame_OakBody";
  body.castShadow = true;
  body.receiveShadow = true;

  group.add(body, face);

  return {
    group,
    dispose() {
      faceGeometry.dispose();
      faceMaterial.dispose();
      bodyGeometry.dispose();
      bodyMaterial.dispose();
    },
  };
}
