import { OrthographicCamera, Scene, SRGBColorSpace, WebGLRenderer } from "three";
import { createDriftingMotes } from "./driftingMotes";
import type { QualityProfile } from "./qualityProfile";
import { sunPath } from "./ridgeProfile";
import { createRidgeTerrain } from "./ridgeTerrain";
import { createSkyEnvironment } from "./skyEnvironment";
import { createSunGlow } from "./sunGlow";

export type DawnSceneHandle = { dispose: () => void };

type Options = {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  quality: QualityProfile;
  onFirstFrame: () => void;
  onFailure: () => void;
};

const DAWN_START = 0.55;
const DAWN_SECONDS = 22;

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
};

export function createDawnScene({ canvas, container, quality, onFirstFrame, onFailure }: Options): DawnSceneHandle {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: quality.antialias,
    alpha: false,
    powerPreference: "low-power",
    stencil: false,
    depth: false,
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.autoClear = true;

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, -10, 10);
  camera.position.z = 5;

  const sky = createSkyEnvironment();
  const sun = createSunGlow();
  const terrain = createRidgeTerrain(quality.ridgeSegments);
  const motes = createDriftingMotes(quality.moteCount);
  scene.add(sky.mesh, sun.mesh, terrain.group, motes.points);

  let aspect = 1;
  let elapsed = 0;
  let lastNow = 0;
  let lastFrame = 0;
  let rafId = 0;
  let visible = true;
  let inView = true;
  let firstFrameSent = false;
  let disposed = false;

  const resize = () => {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const ratio = Math.min(window.devicePixelRatio || 1, quality.maxPixelRatio);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    aspect = width / height;
    camera.left = -aspect;
    camera.right = aspect;
    camera.updateProjectionMatrix();
    motes.setPixelRatio(ratio);
    renderFrame();
  };

  const renderFrame = () => {
    const dawn = DAWN_START + (1 - DAWN_START) * smoothstep(0, DAWN_SECONDS, elapsed);
    const rise = smoothstep(0, DAWN_SECONDS, elapsed);
    const sunX = aspect * sunPath.x - rise * sunPath.drift;
    const sunY = sunPath.startY + (sunPath.endY - sunPath.startY) * (0.45 + 0.55 * rise);

    sky.update(dawn);
    sun.update({ x: sunX, y: sunY }, dawn, elapsed);
    terrain.update(sunX, dawn, elapsed);
    motes.update(elapsed, { x: sunX - 0.2, y: -0.62 }, Math.min(aspect * 1.1, 2.2), dawn);
    renderer.render(scene, camera);

    if (!firstFrameSent) {
      firstFrameSent = true;
      onFirstFrame();
    }
  };

  const tick = (now: number) => {
    rafId = requestAnimationFrame(tick);
    const interval = elapsed > DAWN_SECONDS ? Math.max(quality.frameInterval, 1000 / 20) : quality.frameInterval;
    if (now - lastFrame < interval) return;
    const delta = lastNow ? Math.min((now - lastNow) / 1000, 0.1) : 0;
    lastNow = now;
    lastFrame = now;
    elapsed += delta;
    renderFrame();
  };

  const syncLoop = () => {
    const shouldRun = visible && inView && !disposed;
    if (shouldRun && !rafId) {
      lastNow = 0;
      rafId = requestAnimationFrame(tick);
    } else if (!shouldRun && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const onVisibility = () => {
    visible = document.visibilityState === "visible";
    syncLoop();
  };

  const onContextLost = (event: Event) => {
    event.preventDefault();
    handle.dispose();
    onFailure();
  };

  const intersection = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      syncLoop();
    },
    { rootMargin: "80px" }
  );
  const resizeObserver = new ResizeObserver(resize);

  intersection.observe(container);
  resizeObserver.observe(container);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);

  resize();
  syncLoop();

  const handle: DawnSceneHandle = {
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      rafId = 0;
      intersection.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      sky.dispose();
      sun.dispose();
      terrain.dispose();
      motes.dispose();
      renderer.dispose();
    },
  };

  return handle;
}
