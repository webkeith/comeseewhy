import { ACESFilmicToneMapping, Group, type Material, type Mesh, PCFSoftShadowMap, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { createBookCover } from "./bookCover";
import { PAGE, pagePointToLocal } from "./bookLayout";
import { createMagnifierLens } from "./magnifierLens";
import { createPageBlock } from "./pageBlock";
import { createPageSurface } from "./pageSurface";
import { createBlankPageTexture, createBumpTexture, createLeftPageTexture, createRightPageTexture, type PageCopy } from "./pageTexture";
import { createRibbonMarker } from "./ribbonMarker";
import { createTableShadow } from "./tableShadow";
import { createReadingLight } from "./readingLight";

export type AnchorBox = { id: string; x: number; y: number; w: number; h: number };
export type BookScene = { dispose: () => void; setRest: (id: string) => void };

type Options = {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  copy: PageCopy;
  leftLines: string[];
  lowPower: boolean;
  fonts: { serif: string; sans: string };
  maxPixelRatio: number;
  reducedMotion: boolean;
  onLayout: (anchors: AnchorBox[]) => void;
  onFailure: () => void;
};

const LENS_ZOOM = 1.4;
const LENS_RADIUS = 0.25;

export function createBookScene({ canvas, container, copy, leftLines, lowPower, fonts, maxPixelRatio, reducedMotion, onLayout, onFailure }: Options): BookScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearAlpha(0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.1, 20);
  camera.position.set(0.2, 3.72, 0.92);
  camera.lookAt(0.2, 0, 0.02);

  const book = new Group();
  book.name = "OpenBook";
  book.position.x = -0.38;
  const cover = createBookCover();
  const block = createPageBlock();
  const ribbon = createRibbonMarker();
  const table = createTableShadow();
  const bump = createBumpTexture();
  const right = createRightPageTexture(copy, fonts.serif, fonts.sans, anisotropy);
  const leftTexture = createLeftPageTexture(leftLines, fonts.serif, anisotropy);
  const blankRight = createBlankPageTexture("right", 71);
  const blankLeft = createBlankPageTexture("left", 83);
  const rightPage = createPageSurface({ side: "right", map: right.texture, bumpMap: bump, lift: 0.004 });
  const leftPage = createPageSurface({ side: "left", map: leftTexture, bumpMap: bump, lift: 0.004 });
  const sheets: Mesh[] = [
    createPageSurface({ side: "right", map: blankRight, bumpMap: bump, amplitude: 0.2, lift: 0.0015, overhang: 0.006, name: "SheetRight1" }),
    createPageSurface({ side: "right", map: blankRight, bumpMap: bump, amplitude: 0.192, lift: -0.001, overhang: 0.011, name: "SheetRight2" }),
    createPageSurface({ side: "left", map: blankLeft, bumpMap: bump, amplitude: 0.2, lift: 0.0015, overhang: 0.006, name: "SheetLeft1" }),
    createPageSurface({ side: "left", map: blankLeft, bumpMap: bump, amplitude: 0.192, lift: -0.001, overhang: 0.011, name: "SheetLeft2" }),
  ];
  book.add(cover.group, block.group, ...sheets, leftPage, rightPage, ribbon.mesh);
  const light = createReadingLight(lowPower ? 1024 : 2048);
  light.group.position.x = book.position.x;
  table.group.position.x = book.position.x;
  scene.add(table.group, book, light.group);

  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  book.rotation.y = -0.07;
  book.updateMatrixWorld(true);

  const lens = createMagnifierLens(LENS_ZOOM);
  const scratch = new Vector3();
  const project = (px: number, py: number) => {
    scratch.set(...pagePointToLocal(px, py)).applyMatrix4(rightPage.matrixWorld).project(camera);
    return { x: (scratch.x * 0.5 + 0.5) * width, y: (-scratch.y * 0.5 + 0.5) * height };
  };

  let width = 1;
  let height = 1;
  let raf = 0;
  let disposed = false;
  let layoutDirty = true;
  const pos = { x: 0, y: 0, tx: 0, ty: 0, set: false };
  let rest = { x: 0, y: 0 };
  let restId = right.anchors[0]?.id ?? "";
  const restPoint = () => {
    const a = right.anchors.find((item) => item.id === restId);
    return a ? project(a.px + a.pw / 2, a.py + a.ph / 2) : project(PAGE.texWidth * 0.52, PAGE.texHeight * 0.44);
  };
  let bounds = { left: 0, top: 0, right: 0, bottom: 0 };

  const draw = () => {
    raf = 0;
    if (disposed) return;
    const dx = pos.tx - pos.x;
    const dy = pos.ty - pos.y;
    const moving = !reducedMotion && Math.hypot(dx, dy) > 0.4;
    pos.x = moving ? pos.x + dx * 0.22 : pos.tx;
    pos.y = moving ? pos.y + dy * 0.22 : pos.ty;
    lens.render(renderer, scene, camera, pos.x, pos.y);
    if (layoutDirty) {
      layoutDirty = false;
      onLayout(
        right.anchors.map((a) => {
          const p0 = project(a.px, a.py);
          const p1 = project(a.px + a.pw, a.py + a.ph);
          return { id: a.id, x: Math.min(p0.x, p1.x), y: Math.min(p0.y, p1.y), w: Math.abs(p1.x - p0.x), h: Math.abs(p1.y - p0.y) };
        }),
      );
    }
    if (moving) raf = requestAnimationFrame(draw);
  };
  const requestDraw = () => {
    if (!raf && !disposed) raf = requestAnimationFrame(draw);
  };

  const resize = () => {
    width = Math.max(container.clientWidth, 1);
    height = Math.max(container.clientHeight, 1);
    const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const centre = camera.aspect > 1.15 ? book.position.x + 0.03 : 0.2;
    camera.position.set(centre, 3.72, 0.92);
    camera.lookAt(centre, 0, 0.02);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    lens.resize(width, height, Math.min(width, height) * LENS_RADIUS, ratio);
    rest = restPoint();
    const a = project(-PAGE.texWidth, 0);
    const b = project(PAGE.texWidth, PAGE.texHeight);
    const c = project(PAGE.texWidth, 0);
    const d = project(-PAGE.texWidth, PAGE.texHeight);
    bounds = { left: Math.min(a.x, d.x), top: Math.min(a.y, c.y), right: Math.max(b.x, c.x), bottom: Math.max(b.y, d.y) };
    if (!pos.set) {
      pos.x = pos.tx = rest.x;
      pos.y = pos.ty = rest.y;
    } else {
      pos.tx = rest.x;
      pos.ty = rest.y;
    }
    layoutDirty = true;
    requestDraw();
  };

  const aim = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const over = x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
    pos.set = over;
    pos.tx = over ? x : rest.x;
    pos.ty = over ? y : rest.y;
    requestDraw();
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "touch") aim(e);
  };
  const onLeave = () => {
    pos.set = false;
    pos.tx = rest.x;
    pos.ty = rest.y;
    requestDraw();
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    handle.dispose();
    onFailure();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  canvas.addEventListener("webglcontextlost", onLost);
  container.addEventListener("pointermove", onMove, { passive: true });
  container.addEventListener("pointerleave", onLeave);
  resize();

  const handle: BookScene = {
    setRest(id) {
      if (id === restId) return;
      restId = id;
      rest = restPoint();
      if (!pos.set) {
        pos.tx = rest.x;
        pos.ty = rest.y;
        requestDraw();
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      lens.dispose();
      cover.dispose();
      block.dispose();
      ribbon.dispose();
      table.dispose();
      light.dispose();
      for (const page of [leftPage, rightPage, ...sheets]) {
        page.geometry.dispose();
        (page.material as Material).dispose();
      }
      for (const texture of [right.texture, leftTexture, blankRight, blankLeft, bump]) texture.dispose();
      renderer.dispose();
    },
  };
  return handle;
}
