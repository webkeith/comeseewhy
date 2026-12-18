import { ACESFilmicToneMapping, PCFShadowMap, PerspectiveCamera, SRGBColorSpace, Scene, Vector3, WebGLRenderer } from "three";
import { LAMP, createOilLamp } from "../../manuscript-hero/scene/oilLamp";
import { FRAME, createCarvedFrame } from "./carvedFrame";
import { createFramedPicture } from "./framedPicture";
import { SHELF, createMantleShelf } from "./mantleShelf";
import { createTimberWall } from "./timberWall";
import { createWallDust } from "./wallDust";
import { createLanternLighting } from "./lanternLighting";
import { loadWoodHeroTextures } from "./woodHeroTextures";

export type LampPlacement = { left: number; top: number; width: number; height: number };

export type WoodHeroScene = {
  setLamp: (on: boolean) => void;
  dispose: () => void;
};

type Options = {
  anchor: HTMLElement;
  picture: string | null;
  reducedMotion: boolean;
  onReady: () => void;
  onFailure: () => void;
  onLampPlace: (placement: LampPlacement) => void;
};

const STAGE = { left: SHELF.centerX - SHELF.width / 2, right: SHELF.centerX + SHELF.width / 2, top: FRAME.height / 2 + 0.04, bottom: SHELF.top - SHELF.height };
const LAMP_FADE_MS = 520;
const DIMMED = 0.3;
const INTRO_MS = 1400;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export async function createWoodHeroScene(container: HTMLElement, options: Options): Promise<WoodHeroScene | null> {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    options.onFailure();
    return null;
  }
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");

  let textures;
  try {
    textures = await loadWoodHeroTextures(options.picture, Math.min(4, renderer.capabilities.getMaxAnisotropy()));
  } catch {
    renderer.dispose();
    options.onFailure();
    return null;
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 80);
  const wall = createTimberWall(textures.timber, textures.timberRelief);
  const frame = createCarvedFrame(textures.frame, textures.frameRelief);
  const picture = createFramedPicture(textures.picture);
  const shelf = createMantleShelf(textures.shelf);
  const lamp = createOilLamp({ metalColor: "#a39c8c", glowSize: 0.85, glowOpacity: 0.55 });

  lamp.group.position.set(1.44, SHELF.top, SHELF.depth * 0.55);
  lamp.group.rotation.y = -0.45;
  lamp.group.scale.setScalar(1.08);
  const bail = lamp.group.getObjectByName("Lantern_BailHandle");
  if (bail) bail.visible = false;
  const flame = new Vector3(lamp.group.position.x, SHELF.top + (LAMP.flameHeight + 0.08) * lamp.group.scale.y, lamp.group.position.z);
  const lighting = createLanternLighting(new Vector3(flame.x - 0.34, flame.y + 0.22, flame.z + 1.05), 512);
  const dust = createWallDust(flame);

  scene.add(wall.mesh, frame.group, picture.mesh, shelf.mesh, lamp.group, lighting.group, dust.points);

  let disposed = false;
  let frameId = 0;
  let inView = true;
  let lampTarget = 1;
  let lampLevel = 1;
  let intro = options.reducedMotion ? 1 : 0;
  let introStart = 0;
  let last = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const base = { x: 0, y: 0, z: 10 };

  const projected = new Vector3();
  const edge = new Vector3();
  const place = () => {
    const stageRect = options.anchor.getBoundingClientRect();
    const rect = container.getBoundingClientRect();
    camera.position.set(base.x + pointer.x * 0.14, base.y + pointer.y * 0.08, base.z);
    camera.lookAt(base.x, base.y, 0);
    camera.updateMatrixWorld();
    lamp.group.updateMatrixWorld();
    const { top, foot, radius } = lamp.bounds();
    const toStage = (point: Vector3) => {
      projected.copy(point).project(camera);
      return { x: rect.left + ((projected.x + 1) / 2) * rect.width - stageRect.left, y: rect.top + ((1 - projected.y) / 2) * rect.height - stageRect.top };
    };
    const a = toStage(top);
    const b = toStage(foot);
    edge.copy(foot).setX(foot.x + radius);
    const c = toStage(edge);
    const half = Math.max(22, Math.abs(c.x - b.x) * 1.1);
    options.onLampPlace({ left: b.x - half, top: a.y - 4, width: half * 2, height: Math.max(44, b.y - a.y + 8) });
  };

  const frameCamera = () => {
    const stageRect = options.anchor.getBoundingClientRect();
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height || !stageRect.width) return;
    const pixelsPerUnit = stageRect.width / (STAGE.right - STAGE.left);
    const visibleHeight = rect.height / pixelsPerUnit;
    const stageCenterX = (STAGE.left + STAGE.right) / 2;
    const stageCenterY = STAGE.top - (stageRect.height / pixelsPerUnit) / 2;
    base.z = visibleHeight / (2 * Math.tan((camera.fov * Math.PI) / 360)) + FRAME.depth;
    base.x = stageCenterX + (rect.left + rect.width / 2 - (stageRect.left + stageRect.width / 2)) / pixelsPerUnit;
    base.y = stageCenterY - (rect.top + rect.height / 2 - (stageRect.top + stageRect.height / 2)) / pixelsPerUnit;
    camera.far = base.z + 20;
    camera.updateProjectionMatrix();
    wall.mesh.position.set(base.x, base.y, 0);
    place();
  };

  const request = () => {
    if (!frameId && !disposed) frameId = requestAnimationFrame(draw);
  };

  const draw = () => {
    frameId = 0;
    if (disposed) return;
    const now = performance.now();
    const delta = last ? Math.min(80, now - last) : 16;
    last = now;
    if (introStart && intro < 1) intro = Math.min(1, (now - introStart) / INTRO_MS);
    if (lampLevel !== lampTarget) {
      const step = options.reducedMotion ? 1 : delta / LAMP_FADE_MS;
      lampLevel = lampTarget > lampLevel ? Math.min(lampTarget, lampLevel + step) : Math.max(lampTarget, lampLevel - step);
    }
    const seconds = now / 1000;
    const flicker = options.reducedMotion ? 1 : 1 + 0.045 * Math.sin(seconds * 9.3) + 0.03 * Math.sin(seconds * 21.7 + 1.3) + 0.02 * Math.sin(seconds * 37.1);
    const warm = ease(intro);
    const glow = (DIMMED + (1 - DIMMED) * lampLevel) * warm;
    lamp.setLevel(glow, flicker);
    lighting.setLevel(glow, flicker);
    dust.setLevel(glow);
    const moving = Math.abs(pointer.tx - pointer.x) > 0.001 || Math.abs(pointer.ty - pointer.y) > 0.001;
    if (moving) {
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      place();
    }
    if (!options.reducedMotion) dust.update(seconds);
    renderer.render(scene, camera);
    const settling = intro < 1 || lampLevel !== lampTarget || moving;
    if (settling || (!options.reducedMotion && inView && !document.hidden)) request();
    else last = 0;
  };

  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    frameCamera();
    renderer.shadowMap.needsUpdate = true;
    request();
  };

  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none";
  container.appendChild(renderer.domElement);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resizeObserver.observe(options.anchor);
  const viewObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) request();
  });
  viewObserver.observe(container);
  const onVisibility = () => request();
  document.addEventListener("visibilitychange", onVisibility);
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !options.reducedMotion;
  const onPointer = (event: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    if (event.clientY < rect.top || event.clientY > rect.bottom) return;
    pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.ty = -((event.clientY - rect.top) / rect.height - 0.5) * 2;
    request();
  };
  if (fine) window.addEventListener("pointermove", onPointer, { passive: true });
  const onLost = () => {
    scene3d.dispose();
    options.onFailure();
  };
  renderer.domElement.addEventListener("webglcontextlost", onLost);

  resize();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (disposed) return;
      introStart = performance.now();
      request();
      options.onReady();
    }),
  );

  const scene3d: WoodHeroScene = {
    setLamp(on) {
      lampTarget = on ? 1 : 0;
      request();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (fine) window.removeEventListener("pointermove", onPointer);
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      wall.dispose();
      frame.dispose();
      picture.dispose();
      shelf.dispose();
      lamp.dispose();
      lighting.dispose();
      dust.dispose();
      textures.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
  return scene3d;
}
