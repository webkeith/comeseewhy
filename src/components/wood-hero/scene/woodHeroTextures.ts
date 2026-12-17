import { LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace, TextureLoader, type Texture } from "three";

export type WoodHeroTextures = {
  timber: Texture;
  timberRelief: Texture;
  frame: Texture;
  frameRelief: Texture;
  shelf: Texture;
  picture: Texture | null;
  dispose: () => void;
};

const albedo = (texture: Texture, anisotropy: number) => {
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  return texture;
};

export async function loadWoodHeroTextures(pictureSrc: string | null, anisotropy: number): Promise<WoodHeroTextures> {
  const loader = new TextureLoader();
  const pictureUrl = pictureSrc && (pictureSrc.endsWith(".svg") ? pictureSrc : `/_next/image?url=${encodeURIComponent(pictureSrc)}&w=1080&q=75`);
  const [timber, timberRelief, frame, frameRelief, shelf, picture] = await Promise.all([
    loader.loadAsync("/textures/timber-wall.webp"),
    loader.loadAsync("/textures/timber-wall-relief.webp"),
    loader.loadAsync("/images/hero/frame.webp"),
    loader.loadAsync("/images/hero/frame-relief.webp"),
    loader.loadAsync("/images/hero/shelf.webp"),
    pictureUrl ? loader.loadAsync(pictureUrl).catch(() => null) : Promise.resolve(null),
  ]);
  for (const texture of [timber, timberRelief]) texture.wrapS = texture.wrapT = RepeatWrapping;
  albedo(timber, anisotropy);
  albedo(frame, anisotropy);
  albedo(shelf, anisotropy);
  if (picture) albedo(picture, anisotropy);
  const all = [timber, timberRelief, frame, frameRelief, shelf, picture];

  return {
    timber,
    timberRelief,
    frame,
    frameRelief,
    shelf,
    picture,
    dispose() {
      for (const texture of all) texture?.dispose();
    },
  };
}
