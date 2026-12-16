import type { Block } from "./pages";

export type Heading = Extract<Block, { type: "heading" }>;
export type Paragraph = Extract<Block, { type: "p" }>;
export type Group = { heading: Heading | null; id: string; blocks: Block[] };
export type Term = { term: string; body: Block[] };

export const plain = (html: string): string =>
  html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

export const slug = (text: string): string =>
  text
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function groupBy(blocks: Block[], level: number): { intro: Block[]; groups: Group[] } {
  const intro: Block[] = [];
  const groups: Group[] = [];
  let pendingAnchor: string | null = null;
  for (const block of blocks) {
    if (block.type === "anchor") {
      pendingAnchor = block.id;
      continue;
    }
    if (block.type === "heading" && block.level === level) {
      groups.push({ heading: block, id: block.id || pendingAnchor || slug(block.text), blocks: [] });
      pendingAnchor = null;
      continue;
    }
    (groups.length ? groups[groups.length - 1].blocks : intro).push(block);
  }
  return { intro, groups };
}

const isStrong = (b: Block | undefined): b is Paragraph => !!b && b.type === "p" && b.tone === "strong";

export function splitPairs(blocks: Block[]): { before: Block[]; pairs: Term[]; after: Block[] } {
  const start = blocks.findIndex((b, i) => isStrong(b) && blocks[i + 1]?.type === "p" && !isStrong(blocks[i + 1]));
  if (start < 0) return { before: blocks, pairs: [], after: [] };
  const pairs: Term[] = [];
  let i = start;
  while (isStrong(blocks[i])) {
    const term = plain((blocks[i] as Paragraph).html);
    const body: Block[] = [];
    i += 1;
    while (blocks[i] && blocks[i].type === "p" && !isStrong(blocks[i]) && (blocks[i] as Paragraph).tone !== "note" && (blocks[i] as Paragraph).tone !== "lead") {
      body.push(blocks[i]);
      i += 1;
    }
    if (!body.length) break;
    pairs.push({ term, body });
  }
  return { before: blocks.slice(0, start), pairs, after: blocks.slice(i) };
}

export const answerText = (blocks: Block[]): string =>
  blocks
    .map((b) => (b.type === "p" ? plain(b.html) : b.type === "list" ? b.items.map(plain).join(" ") : ""))
    .filter(Boolean)
    .join(" ");
