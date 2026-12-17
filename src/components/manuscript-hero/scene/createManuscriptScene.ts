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
import { createTurningPage } from "./turningPage";

export type ManuscriptScene = {
  show: (spread: Spread) => void;
  turn: (from: Spread, to: Spread, direction: 1 | -1, duration: number) => void;
  setZoom: (amount: number) => void;
  dispose: () => void;
};

type Options = { anchor: HTMLElement; serif: string; reducedMotion: boolean; onReady: () => void; onFailure: () => void };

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

  const anisotropy = renderer.capabilities.getMaxAnisotropy();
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
  book.add(cover.group, blocks.group, pages.left, pages.right, turning.group);
  scene.add(table.mesh, book, beams.group, dust.points, lighting.group);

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

  const draw = () => {
    frame = 0;
    if (disposed) return;
    const now = performance.now();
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
    if (flip || (!options.reducedMotion && inView && !document.hidden)) request();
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
  };

  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min((window.devicePixelRatio || 1) * 1.1, 2));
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
  const onLost = (event: Event) => {
    event.preventDefault();
    options.onFailure();
  };
  renderer.domElement.addEventListener("webglcontextlost", onLost);

  resize();
  let announced = false;

  return {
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
        requestAnimationFrame(() => requestAnimationFrame(options.onReady));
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
    dispose() {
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
      textures.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
