import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader } from "three";

const BASE = "/textures/manuscript/";

export type ManuscriptTextures = {
  leather: Texture;
  oak: Texture;
  pageEdge: Texture;
  dust: Texture;
  pageLeft: HTMLImageElement;
  pageRight: HTMLImageElement;
  dispose: () => void;
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });

export function prepareAlbedo<T extends Texture>(texture: T, anisotropy: number): T {
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function dustSprite(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "rgba(255, 236, 190, 1)");
  glow.addColorStop(0.25, "rgba(255, 224, 163, 0.55)");
  glow.addColorStop(1, "rgba(255, 224, 163, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export async function loadManuscriptTextures(anisotropy: number): Promise<ManuscriptTextures> {
  const loader = new TextureLoader();
  const [leather, oak, pageEdge, pageLeft, pageRight] = await Promise.all([
    loader.loadAsync(`${BASE}leather-cover.webp`),
    loader.loadAsync(`${BASE}oak-table.webp`),
    loader.loadAsync(`${BASE}page-block-edge.webp`),
    loadImage(`${BASE}page-left.webp`),
    loadImage(`${BASE}page-right.webp`),
  ]);

  for (const texture of [leather, oak, pageEdge]) {
    texture.wrapS = texture.wrapT = RepeatWrapping;
    prepareAlbedo(texture, anisotropy);
  }
  leather.repeat.set(1.1, 1.4);
  const dust = dustSprite();

  return {
    leather,
    oak,
    pageEdge,
    dust,
    pageLeft,
    pageRight,
    dispose() {
      leather.dispose();
      oak.dispose();
      pageEdge.dispose();
      dust.dispose();
    },
  };
}
