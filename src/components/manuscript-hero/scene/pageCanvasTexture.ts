import { CanvasTexture } from "three";
import { manuscript, type Spread } from "../manuscriptContent";
import { prepareAlbedo } from "./manuscriptTextures";

const W = 1024;
const H = 1365;
const INK = "#22170a";
const RUBRIC = "#8a2f1c";
const UMBER = "#6b4a17";

type Side = "left" | "right";

function wrap(ctx: CanvasRenderingContext2D, text: string, width: (line: number) => number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width(lines.length)) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function runningHead(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, serif: string) {
  ctx.font = `600 27px ${serif}`;
  ctx.fillStyle = UMBER;
  ctx.letterSpacing = "5px";
  ctx.fillText(text.toUpperCase(), x, y);
  ctx.letterSpacing = "0px";
  ctx.fillRect(x, y + 16, width, 1.5);
}

function drawLeft(ctx: CanvasRenderingContext2D, spread: Spread, serif: string) {
  const x = 150;
  const width = 730;
  runningHead(ctx, spread.label, x, 150, width, serif);

  const size = 46;
  const leading = 60;
  let y = 262;
  spread.passage.forEach((verse, index) => {
    let text = verse;
    let indent = 0;
    if (index === 0) {
      ctx.font = `700 150px ${serif}`;
      ctx.fillStyle = RUBRIC;
      const cap = verse.charAt(0);
      ctx.fillText(cap, x - 4, y + 78);
      indent = ctx.measureText(cap).width + 14;
      text = verse.slice(1);
    }
    ctx.font = `600 ${size}px ${serif}`;
    ctx.fillStyle = INK;
    const lines = wrap(ctx, text, (line) => width - (indent && line < 2 ? indent : 0));
    lines.forEach((line, n) => {
      ctx.fillText(line, x + (indent && n < 2 ? indent : 0), y);
      y += leading;
    });
    if (index === 0 && lines.length < 2) y += leading;
    y += 16;
  });

  ctx.font = `italic 500 31px ${serif}`;
  ctx.fillStyle = UMBER;
  ctx.fillText(`${spread.reference} · ${manuscript.translation}`, x, Math.max(y + 28, 1150));
}

function drawRight(ctx: CanvasRenderingContext2D, spread: Spread, serif: string) {
  const x = 140;
  const width = 730;
  runningHead(ctx, spread.reference, x, 150, width, serif);

  ctx.font = `italic 500 34px ${serif}`;
  ctx.fillStyle = UMBER;
  ctx.fillText(manuscript.cards.source, x, 236);

  ctx.font = `600 56px ${serif}`;
  ctx.fillStyle = RUBRIC;
  let y = 318;
  for (const line of wrap(ctx, spread.source.title, () => width).slice(0, 4)) {
    ctx.fillText(line, x, y);
    y += 66;
  }

  ctx.font = `600 38px ${serif}`;
  ctx.fillStyle = INK;
  y += 22;
  for (const line of wrap(ctx, spread.source.lead, () => width).slice(0, 9)) {
    ctx.fillText(line, x, y);
    y += 51;
  }

  if (spread.also.length) {
    y = Math.max(y + 34, 900);
    ctx.fillStyle = UMBER;
    ctx.fillRect(x, y, width, 1.5);
    ctx.font = `italic 500 34px ${serif}`;
    for (const ref of spread.also) {
      y += 52;
      ctx.fillText(ref, x, y);
    }
  }
}

export function createPageTexture(side: Side, spread: Spread, base: HTMLImageElement, serif: string, anisotropy: number): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(base, 0, 0, W, H);
  ctx.globalCompositeOperation = "source-atop";
  ctx.globalAlpha = 0.97;
  ctx.textBaseline = "alphabetic";
  if (side === "left") drawLeft(ctx, spread, serif);
  else drawRight(ctx, spread, serif);
  const texture = new CanvasTexture(canvas);
  texture.name = `Page_${side}_${spread.id}`;
  return prepareAlbedo(texture, anisotropy);
}
