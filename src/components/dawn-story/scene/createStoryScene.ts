import { OrthographicCamera, Scene, SRGBColorSpace, WebGLRenderer } from "three";
import { createDriftingMotes } from "../../hero-scene/scene/driftingMotes";
import type { QualityProfile } from "../../hero-scene/scene/qualityProfile";
import { createRidgeTerrain } from "../../hero-scene/scene/ridgeTerrain";
import { createSkyEnvironment } from "../../hero-scene/scene/skyEnvironment";
import { createSunGlow } from "../../hero-scene/scene/sunGlow";
import { createLightPath } from "./lightPath";
import { storyTimeline } from "./storyTimeline";
import { createStarField } from "./starField";

export type StoryScene = {
  setProgress: (progress: number) => void;
  dispose: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  quality: QualityProfile;
  onFirstFrame: () => void;
  onFailure: () => void;
};

export function createStoryScene({ canvas, container, quality, onFirstFrame, onFailure }: Options): StoryScene {
  const renderer = new WebGLRenderer({ canvas, antialias: quality.antialias, alpha: false, powerPreference: "low-power", stencil: false, depth: false });
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, -10, 10);
  camera.position.z = 5;

  const sky = createSkyEnvironment();
  const stars = createStarField(quality.tier === "low" ? 70 : 140);
  const sun = createSunGlow();
  const terrain = createRidgeTerrain(quality.ridgeSegments);
  const path = createLightPath();
  const motes = createDriftingMotes(quality.moteCount);
  scene.add(sky.mesh, stars.points, sun.mesh, terrain.group, path.mesh, motes.points);

  let aspect = 1;
  let target = 0;
  let current = 0;
  let time = 0;
  let lastNow = 0;
  let lastFrame = 0;
  let rafId = 0;
  let inView = false;
  let visible = document.visibilityState === "visible";
  let firstSent = false;
  let disposed = false;

  const draw = () => {
    const s = storyTimeline(current, aspect);
    sky.update(s.dawn, s.night);
    stars.update(time, s.stars);
    sun.update(s.sun, s.dawn, time);
    terrain.update(s.sun.x, s.dawn, time, { lift: s.lift, night: s.night });
    path.update(s.path, time, s.sun);
    motes.update(time, { x: s.sun.x - 0.2, y: -0.62 }, Math.min(aspect * 1.1, 2.2), s.motes);
    renderer.render(scene, camera);
    if (!firstSent) {
      firstSent = true;
      onFirstFrame();
    }
  };

  const tick = (now: number) => {
    rafId = 0;
    if (disposed || !inView || !visible) return;
    const settling = Math.abs(target - current) > 0.0005;
    const interval = settling ? 1000 / 60 : quality.frameInterval * 1.4;
    if (now - lastFrame >= interval) {
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.1) : 0;
      lastNow = now;
      lastFrame = now;
      time += dt;
      current += (target - current) * (1 - Math.exp(-dt * 7));
      if (!settling) current = target;
      draw();
    }
    rafId = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (!rafId && inView && visible && !disposed) {
      lastNow = 0;
      rafId = requestAnimationFrame(tick);
    }
  };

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
    stars.setPixelRatio(ratio);
    draw();
  };

  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    wake();
  });
  const ro = new ResizeObserver(resize);
  const onVisibility = () => {
    visible = document.visibilityState === "visible";
    wake();
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    handle.dispose();
    onFailure();
  };

  io.observe(container);
  ro.observe(container);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onLost);
  resize();

  const handle: StoryScene = {
    setProgress(progress) {
      target = Math.min(Math.max(progress, 0), 1);
      wake();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      sky.dispose();
      stars.dispose();
      sun.dispose();
      terrain.dispose();
      path.dispose();
      motes.dispose();
      renderer.dispose();
    },
  };
  return handle;
}
