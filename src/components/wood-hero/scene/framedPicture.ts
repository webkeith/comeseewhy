import { Mesh, MeshStandardMaterial, PlaneGeometry, type Texture } from "three";
import { FRAME, OPENING } from "./carvedFrame";

export function createFramedPicture(pictureMap: Texture | null) {
  const margin = 0.06;
  const width = FRAME.width * (1 - OPENING.left - OPENING.right) + margin;
  const height = FRAME.height * (1 - OPENING.top - OPENING.bottom) + margin;
  if (pictureMap) {
    const image = pictureMap.image as { width: number; height: number };
    const imageAspect = image.width / image.height;
    const aspect = width / height;
    if (imageAspect > aspect) {
      pictureMap.repeat.set(aspect / imageAspect, 1);
      pictureMap.offset.set((1 - aspect / imageAspect) / 2, 0);
    } else {
      pictureMap.repeat.set(1, imageAspect / aspect);
      pictureMap.offset.set(0, (1 - imageAspect / aspect) / 2);
    }
  }
  const geometry = new PlaneGeometry(width, height);
  const material = new MeshStandardMaterial({
    map: pictureMap,
    color: pictureMap ? "#ffffff" : "#1a120b",
    emissive: "#ffffff",
    emissiveMap: pictureMap,
    emissiveIntensity: pictureMap ? 0.16 : 0,
    roughness: 0.85,
    metalness: 0,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = "FramedPicture";
  mesh.position.set(
    (FRAME.width * (OPENING.left - OPENING.right)) / 2,
    (FRAME.height * (OPENING.bottom - OPENING.top)) / 2,
    FRAME.depth * 0.45,
  );
  mesh.receiveShadow = true;

  return {
    mesh,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
