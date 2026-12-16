import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { PAGE, type PageAnchor } from "./bookLayout";
import { createBumpCanvas, inkJitter, paintPaper } from "./paperTexture";

export type PageCopy = { label: string; title: string; paragraphs: string[] };

const INK = "#2a241d";

function pageCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE.texWidth * PAGE.texScale;
  canvas.height = PAGE.texHeight * PAGE.texScale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(PAGE.texScale, PAGE.texScale);
  return { canvas, ctx };
}
const GOLD = "#b07a25";

function inkLayer(draw: (ctx: CanvasRenderingContext2D) => void, seed: number): HTMLCanvasElement {
  const { canvas: layer, ctx } = pageCanvas();
  draw(ctx);
  inkJitter(ctx, seed);
  return layer;
}

function landscape(target: CanvasRenderingContext2D, top: number, mirror = false) {
  const { canvas: layer, ctx } = pageCanvas();
  paintLandscape(ctx, top, mirror);
  ctx.globalCompositeOperation = "destination-out";
  for (const [x0, x1] of [[150, 260], [PAGE.texWidth - 150, PAGE.texWidth - 260]] as const) {
    const fade = ctx.createLinearGradient(x0, 0, x1, 0);
    fade.addColorStop(0, "rgba(0,0,0,1)");
    fade.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(Math.min(x0, x1), top - 80, Math.abs(x1 - x0), 340);
  }
  const base = ctx.createLinearGradient(0, top + 170, 0, top + 236);
  base.addColorStop(0, "rgba(0,0,0,0)");
  base.addColorStop(1, "rgba(0,0,0,1)");
  ctx.fillStyle = base;
  ctx.fillRect(0, top + 170, PAGE.texWidth, 80);
  target.drawImage(layer, 0, 0, PAGE.texWidth, PAGE.texHeight);
}

function paintLandscape(ctx: CanvasRenderingContext2D, top: number, mirror: boolean) {
  const { texWidth: w } = PAGE;
  const left = 150;
  const right = w - 150;
  const ridge = (amp: number, off: number, base: number) => (x: number) => top + base + Math.sin((mirror ? w - x : x) * 0.0062 + off) * amp + Math.sin(x * 0.021 + off * 3) * 3;
  ctx.save();
  const sunX = mirror ? w * 0.36 : w * 0.64;
  const wash = ctx.createRadialGradient(sunX, top + 84, 4, sunX, top + 84, 150);
  wash.addColorStop(0, "rgba(72,60,44,0.16)");
  wash.addColorStop(0.3, "rgba(72,60,44,0.07)");
  wash.addColorStop(1, "rgba(72,60,44,0)");
  ctx.fillStyle = wash;
  ctx.fillRect(left, top - 70, right - left, 240);

  const layers: Array<[number, number, number, string]> = [
    [24, 0.4, 96, "rgba(72,60,44,0.1)"],
    [32, 1.9, 130, "rgba(72,60,44,0.15)"],
    [20, 3.3, 166, "rgba(72,60,44,0.22)"],
  ];
  for (const [amp, off, base, fill] of layers) {
    const f = ridge(amp, off, base);
    ctx.beginPath();
    ctx.moveTo(left, f(left));
    for (let x = left; x <= right; x += 6) ctx.lineTo(x, f(x));
    ctx.lineTo(right, top + 214);
    ctx.quadraticCurveTo((left + right) / 2, top + 232, left, top + 214);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "rgba(42,36,29,0.6)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = left; x <= right; x += 6) {
      if (x === left) ctx.moveTo(x, f(x));
      else ctx.lineTo(x, f(x));
    }
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(42,36,29,0.6)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(sunX, top + 90, 30, Math.PI * 1.02, Math.PI * 1.98);
  ctx.stroke();
  ctx.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.1 + i * 0.1);
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 42, top + 90 + Math.sin(a) * 42);
    ctx.lineTo(sunX + Math.cos(a) * 58, top + 90 + Math.sin(a) * 58);
    ctx.stroke();
  }
  ctx.restore();
}

function finish(canvas: HTMLCanvasElement, anisotropy: number) {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

export function createBumpTexture(): CanvasTexture {
  const texture = new CanvasTexture(createBumpCanvas(5));
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(3, 4);
  return texture;
}

export function createRightPageTexture(copy: PageCopy, serif: string, sans: string, anisotropy: number): { texture: CanvasTexture; anchors: PageAnchor[] } {
  const { canvas, ctx } = pageCanvas();
  const anchors: PageAnchor[] = [];
  const underlines: Array<[number, number, number]> = [];
  paintPaper(ctx, "right", 21);

  const margin = 118;
  const maxWidth = PAGE.texWidth - margin - 96;
  let endY = 0;

  const ink = inkLayer((c) => {
    c.fillStyle = INK;
    c.textAlign = "center";
    const centre = margin + maxWidth / 2;
    c.font = `600 25px ${sans}`;
    c.fillText(copy.label.toUpperCase().split("").join("  "), centre, 186);
    c.font = `500 60px ${serif}`;
    c.fillText(copy.title, centre, 266);
    c.fillRect(centre - 34, 300, 68, 1.5);

    c.textAlign = "left";
    c.font = `400 42px ${serif}`;
    const lineHeight = 64;
    const space = c.measureText(" ").width;
    let y = 392;
    for (const paragraph of copy.paragraphs) {
      let x = margin + 42;
      for (const raw of paragraph.split(" ")) {
        const mark = raw.match(/^\{([A-Z])\}(.*)$/);
        const word = mark ? mark[2] : raw;
        const width = c.measureText(word).width;
        if (x + width > margin + maxWidth) {
          x = margin;
          y += lineHeight;
        }
        c.fillText(word, x, y);
        if (mark) {
          const core = c.measureText(word.replace(/[.,;:!?]+$/, "")).width;
          underlines.push([x, y + 10, core]);
          anchors.push({ id: mark[1], px: x, py: y - 36, pw: core, ph: 52 });
        }
        x += width + space;
      }
      y += lineHeight * 1.2;
    }
    endY = y;
  }, 3);

  landscape(ctx, Math.min(Math.max(endY - 20, 1010), 1180));
  ctx.globalAlpha = 0.93;
  ctx.drawImage(ink, 0, 0, PAGE.texWidth, PAGE.texHeight);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = GOLD;
  ctx.lineCap = "round";
  for (const [x, y, w] of underlines) {
    ctx.lineWidth = 4.5;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(x - 2, y + 1);
    ctx.quadraticCurveTo(x + w / 2, y + 4, x + w + 2, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return { texture: finish(canvas, anisotropy), anchors };
}

export function createLeftPageTexture(lines: string[], serif: string, anisotropy: number): CanvasTexture {
  const { canvas, ctx } = pageCanvas();
  paintPaper(ctx, "left", 47);
  const ink = inkLayer((c) => {
    c.fillStyle = INK;
    c.textAlign = "center";
    c.font = `italic 400 46px ${serif}`;
    const centre = (PAGE.texWidth - 118) / 2 + 20;
    let y = 330;
    for (const line of lines) {
      const words = line.split(" ");
      let current = "";
      for (const word of words) {
        const next = current ? `${current} ${word}` : word;
        if (c.measureText(next).width > 640 && current) {
          c.fillText(current, centre, y);
          y += 62;
          current = word;
        } else current = next;
      }
      c.fillText(current, centre, y);
      y += 62;
      c.fillRect(centre - 14, y - 16, 28, 1.5);
      y += 62;
    }
  }, 9);
  landscape(ctx, 1150, true);
  ctx.globalAlpha = 0.9;
  ctx.drawImage(ink, 0, 0, PAGE.texWidth, PAGE.texHeight);
  ctx.globalAlpha = 1;
  return finish(canvas, anisotropy);
}

export function createBlankPageTexture(side: "left" | "right", seed: number): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE.texWidth / 2;
  canvas.height = PAGE.texHeight / 2;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(0.5, 0.5);
  paintPaper(ctx, side, seed);
  return finish(canvas, 1);
}
