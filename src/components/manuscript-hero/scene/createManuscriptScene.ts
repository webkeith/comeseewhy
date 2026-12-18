import { ACESFilmicToneMapping, Group, PCFShadowMap, PerspectiveCamera, SRGBColorSpace, Scene, Vector3, WebGLRenderer, type CanvasTexture } from "three";
import type { Spread } from "../manuscriptContent";
import { createActivePages } from "./activePages";
import { PAGE } from "./bookShape";
import { createDustMotes } from "./dustMotes";
import { createLeatherCover } from "./leatherCover";
import { createLightBeams } from "./lightBeams";
import { KEY_LIGHT, createManuscriptLighting } from "./manuscriptLighting";
import { loadManuscriptTextures } from "./manuscriptTextures";
import { createPageBlocks } from "./pageBlocks";
import { createPageTexture } from "./pageCanvasTexture";
import { createOakTabletop } from "./oakTabletop";
import { createOilLamp } from "./oilLamp";
import { createTurningPage } from "./turningPage";

export type ManuscriptScene = {
  show: (spread: Spread) => void;
  turn: (from: Spread, to: Spread, direction: 1 | -1, duration: number) => void;
  setZoom: (amount: number) => void;
  setLamp: (on: boolean) => void;
  dispose: () => void;
};

export type LampPlacement = { left: number; top: number; width: number; height: number };

type Options = {
  anchor: HTMLElement;
  serif: string;
  reducedMotion: boolean;
  onReady: () => void;
  onFailure: () => void;
  onLampPlace: (placement: LampPlacement) => void;
};

const LAMP_FADE_MS = 420;
const INTRO_MS = 1400;
const KEY_WITHOUT_LAMP = 0.58;

const CACHE_LIMIT = 4;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export async function createManuscriptScene(container: HTMLElement, options: Options): Promise<ManuscriptScene | null> {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    options.onFailure();
    return null;
  }
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");

  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  let textures;
  try {
    textures = await loadManuscriptTextures(anisotropy);
  } catch {
    renderer.dispose();
    options.onFailure();
    return null;
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 30);
  const book = new Group();
  book.name = "ManuscriptBook";
  book.rotation.y = 0.16;

  const cover = createLeatherCover(textures.leather);
  const blocks = createPageBlocks(textures.pageEdge);
  const pages = createActivePages();
  const turning = createTurningPage();
  const table = createOakTabletop(textures.oak);
  const beams = createLightBeams(KEY_LIGHT.origin, KEY_LIGHT.target, new Vector3(0, 0.6, 0.8));
  const dust = createDustMotes(textures.dust, KEY_LIGHT.origin, KEY_LIGHT.target);
  const lighting = createManuscriptLighting(1024);
  const lamp = createOilLamp();
  book.add(cover.group, blocks.group, pages.left, pages.right, turning.group);
  scene.add(table.mesh, book, lamp.group, beams.group, dust.points, lighting.group);

  const cache = new Map<string, { left: CanvasTexture; right: CanvasTexture }>();
  const texturesFor = (spread: Spread) => {
    let entry = cache.get(spread.id);
    if (!entry) {
      entry = {
        left: createPageTexture("left", spread, textures.pageLeft, options.serif, anisotropy),
        right: createPageTexture("right", spread, textures.pageRight, options.serif, anisotropy),
      };
    } else cache.delete(spread.id);
    cache.set(spread.id, entry);
    return entry;
  };
  const prune = (keep: string[]) => {
    for (const [id, entry] of cache) {
      if (cache.size <= CACHE_LIMIT) break;
      if (keep.includes(id)) continue;
      entry.left.dispose();
      entry.right.dispose();
      cache.delete(id);
    }
  };

  let disposed = false;
  let frame = 0;
  let inView = true;
  let flip: { start: number; duration: number; direction: 1 | -1; to: Spread } | null = null;
  let shown = "";

  let lampTarget = 1;
  let lampLevel = 1;
  let intro = options.reducedMotion ? 1 : 0;
  let introStart = 0;
  let last = 0;

  const draw = () => {
    frame = 0;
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
    lamp.setLevel(lampLevel * warm, flicker);
    lighting.setKeyLevel((KEY_WITHOUT_LAMP + (1 - KEY_WITHOUT_LAMP) * lampLevel) * (0.3 + 0.7 * warm));
    const settling = intro < 1 || lampLevel !== lampTarget;
    if (flip) {
      const t = Math.min(1, (now - flip.start) / flip.duration);
      const p = ease(t);
      turning.pose(flip.direction === 1 ? p : 1 - p);
      if (t >= 1) {
        const done = texturesFor(flip.to);
        pages.setLeft(done.left);
        pages.setRight(done.right);
        turning.group.visible = false;
        shown = flip.to.id;
        prune([shown]);
        flip = null;
      }
    }
    if (!options.reducedMotion) dust.update(now / 1000);
    renderer.render(scene, camera);
    if (flip || settling || (!options.reducedMotion && inView && !document.hidden)) request();
    else last = 0;
  };
  const request = () => {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  };

  let zoom = 0;
  const frameCamera = () => {
    const stage = options.anchor;
    const stageRect = stage.getBoundingClientRect();
    const rect = container.getBoundingClientRect();
    if (!rect.width || !stageRect.width) return;
    const worldPerStage = (PAGE.width * 2 + 0.4) / 0.91;
    const span = worldPerStage * (rect.width / stageRect.width);
    const scale = 1 + zoom * 0.24;
    const distance = Math.max(span / 2 / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect), 2.6) / scale;
    const offsetX = ((stageRect.left + stageRect.width / 2 - (rect.left + rect.width / 2)) / stageRect.width) * worldPerStage;
    const offsetZ = (((stageRect.top + stageRect.height / 2 - (rect.top + rect.height / 2)) / stageRect.width) * worldPerStage) / 0.64;
    const nudge = stageRect.width / stageRect.height > 1.42 ? 0.08 : 0;
    const x = (nudge - offsetX) / scale - zoom * 0.03;
    const z = 0.06 - offsetZ / scale;
    const lift = 0.6 + zoom * 0.12;
    const reach = Math.sqrt(Math.max(0.05, 1 - lift * lift));
    camera.position.set(x, distance * lift, z + distance * reach);
    camera.lookAt(x, 0.05, z);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    const rightRoom = ((rect.right - stageRect.right) / stageRect.width) * worldPerStage + worldPerStage / 2 - 1.2;
    if (rightRoom > 0.62) {
      lamp.group.position.set(1.2 + Math.min(0.46, rightRoom * 0.5), 0, -0.02);
      lamp.group.scale.setScalar(1);
    } else {
      lamp.group.position.set(1.0, 0, -0.93);
      lamp.group.scale.setScalar(0.8);
    }
    lamp.group.updateMatrixWorld();
    const { top, foot, radius } = lamp.bounds();
    const toStage = (point: Vector3) => {
      projected.copy(point).project(camera);
      return {
        x: rect.left + ((projected.x + 1) / 2) * rect.width - stageRect.left,
        y: rect.top + ((1 - projected.y) / 2) * rect.height - stageRect.top,
      };
    };
    const a = toStage(top);
    const b = toStage(foot);
    edge.copy(foot).setX(foot.x + radius);
    const c = toStage(edge);
    const half = Math.max(22, Math.abs(c.x - b.x) * 1.25);
    const lampTop = Math.min(a.y, b.y) - 6;
    const lampHeight = Math.max(44, Math.abs(b.y - a.y) + half * 0.7 + 6);
    options.onLampPlace({ left: b.x - half, top: lampTop, width: half * 2, height: lampHeight });
  };
  const projected = new Vector3();
  const edge = new Vector3();

  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    frameCamera();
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
  const onLost = () => {
    scene3d.dispose();
    options.onFailure();
  };
  renderer.domElement.addEventListener("webglcontextlost", onLost);

  resize();
  let announced = false;

  const scene3d: ManuscriptScene = {
    show(spread) {
      if (flip && flip.to.id === spread.id) return;
      flip = null;
      turning.group.visible = false;
      if (shown !== spread.id) {
        const entry = texturesFor(spread);
        pages.setLeft(entry.left);
        pages.setRight(entry.right);
        shown = spread.id;
        prune([shown]);
      }
      request();
      if (!announced) {
        announced = true;
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            introStart = performance.now();
            request();
            options.onReady();
          }),
        );
      }
    },
    turn(from, to, direction, duration) {
      const a = texturesFor(from);
      const b = texturesFor(to);
      if (direction === 1) {
        pages.setLeft(a.left);
        pages.setRight(b.right);
        turning.setTextures(a.right, b.left);
        turning.pose(0);
      } else {
        pages.setLeft(b.left);
        pages.setRight(a.right);
        turning.setTextures(b.right, a.left);
        turning.pose(1);
      }
      turning.group.visible = true;
      flip = { start: performance.now(), duration, direction, to };
      request();
    },
    setZoom(amount) {
      const next = Math.min(1, Math.max(0, amount));
      if (Math.abs(next - zoom) < 0.0005) return;
      zoom = next;
      frameCamera();
      request();
    },
    setLamp(on) {
      lampTarget = on ? 1 : 0;
      request();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      for (const entry of cache.values()) {
        entry.left.dispose();
        entry.right.dispose();
      }
      cache.clear();
      cover.dispose();
      blocks.dispose();
      pages.dispose();
      turning.dispose();
      table.dispose();
      beams.dispose();
      dust.dispose();
      lighting.dispose();
      lamp.dispose();
      textures.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
  return scene3d;
}
