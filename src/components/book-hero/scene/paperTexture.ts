import { PAGE } from "./bookLayout";

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function paintPaper(ctx: CanvasRenderingContext2D, side: "left" | "right", seed: number) {
  const { texWidth: w, texHeight: h } = PAGE;
  const rand = mulberry(seed);
  const gutterX = side === "right" ? 0 : w;
  const dir = side === "right" ? 1 : -1;

  ctx.fillStyle = "#f1eadb";
  ctx.fillRect(0, 0, w, h);

  const mottle = ctx.createRadialGradient(w * 0.55, h * 0.4, 0, w * 0.55, h * 0.4, h * 0.8);
  mottle.addColorStop(0, "rgba(255,252,244,0.5)");
  mottle.addColorStop(1, "rgba(222,208,180,0.3)");
  ctx.fillStyle = mottle;
  ctx.fillRect(0, 0, w, h);

  const image = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (rand() - 0.5) * 10;
    data[i] += n;
    data[i + 1] += n;
    data[i + 2] += n * 0.8;
  }
  ctx.putImageData(image, 0, 0);

  ctx.lineCap = "round";
  for (let i = 0; i < 2600; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 6 + rand() * 22;
    const angle = rand() * Math.PI;
    ctx.strokeStyle = rand() > 0.5 ? `rgba(255,250,235,${0.05 + rand() * 0.09})` : `rgba(120,92,52,${0.03 + rand() * 0.06})`;
    ctx.lineWidth = 0.6 + rand() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(angle) * len * 0.5 + (rand() - 0.5) * 6, y + Math.sin(angle) * len * 0.5 + (rand() - 0.5) * 6, x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  for (let i = 0; i < 34; i++) {
    const edge = rand() < 0.6;
    const x = edge ? (rand() < 0.5 ? rand() * 90 : w - rand() * 90) : rand() * w;
    const y = rand() * h;
    const r = 3 + rand() * (edge ? 16 : 9);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(150,112,64,${0.05 + rand() * 0.08})`);
    g.addColorStop(1, "rgba(150,104,52,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  for (const [x0, y0, x1, y1] of [
    [0, 0, 0, 70],
    [0, h, 0, h - 70],
    [w - gutterX, 0, w - gutterX - dir * -80, 0],
  ] as const) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "rgba(128,98,58,0.15)");
    g.addColorStop(1, "rgba(128,92,44,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  const gutter = ctx.createLinearGradient(gutterX, 0, gutterX + dir * w * 0.2, 0);
  gutter.addColorStop(0, "rgba(30,24,18,0.78)");
  gutter.addColorStop(0.12, "rgba(52,42,30,0.38)");
  gutter.addColorStop(0.45, "rgba(70,58,40,0.1)");
  gutter.addColorStop(1, "rgba(90,64,30,0)");
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, w, h);

  const sheen = ctx.createLinearGradient(gutterX + dir * w * 0.2, 0, gutterX + dir * w * 0.5, 0);
  sheen.addColorStop(0, "rgba(255,252,240,0)");
  sheen.addColorStop(0.5, "rgba(255,252,240,0.16)");
  sheen.addColorStop(1, "rgba(255,252,240,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
}

export function createBumpCanvas(seed: number): HTMLCanvasElement {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = mulberry(seed);
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const n = 118 + rand() * 30;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = n;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  for (let i = 0; i < 1400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const a = rand() * Math.PI;
    const l = 4 + rand() * 14;
    ctx.strokeStyle = rand() > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.2)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  return canvas;
}

export function inkJitter(ctx: CanvasRenderingContext2D, seed: number) {
  const { texWidth: w, texHeight: h } = PAGE;
  const rand = mulberry(seed);
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 5200; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.05 + rand() * 0.16})`;
    ctx.fillRect(rand() * w, 150 + rand() * (h - 300), 1 + rand() * 1.6, 1 + rand() * 1.6);
  }
  ctx.restore();
}
