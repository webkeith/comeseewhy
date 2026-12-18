import { getPage, type Block } from "./pages";
import { plain, slug } from "./structure";

export type GospelStep = { number: string; title: string; line: string; href: string };
export type GospelAct = { title: string; eyebrow: string; steps: GospelStep[] };

const ACTS = [/gospel-2nd/, /gospel-3rd/, /gospel-(4th|5th)/];

export function gospelView(): { title: string; intro: string; acts: GospelAct[] } | null {
  const page = getPage("/gospel");
  if (!page) return null;
  const overview = page.sections.find((s) => /gospel-6th/.test(s.cls));
  if (!overview) return null;

  const anchors = new Map<string, string>();
  for (const section of page.sections) {
    for (const block of section.blocks as Block[]) {
      if (block.type === "heading" && block.level === 3 && block.number && !/gospel-6th/.test(section.cls)) anchors.set(block.number, slug(block.text));
      if (block.type === "eyebrow") {
        const m = block.text.match(/^(\d{2})\s+(.+)$/);
        if (m) anchors.set(m[1], slug(m[2].toLowerCase()));
      }
    }
  }

  let title = "";
  let intro = "";
  const steps: GospelStep[] = [];
  for (const block of overview.blocks as Block[]) {
    if (block.type === "heading" && block.level === 2) title = block.text;
    else if (block.type === "heading" && block.number) {
      const anchor = anchors.get(block.number);
      steps.push({ number: block.number, title: block.text, line: "", href: anchor ? `/gospel#${anchor}` : "/gospel" });
    } else if (block.type === "p" && steps.length) {
      const last = steps[steps.length - 1];
      last.line = [last.line, plain(block.html)].filter(Boolean).join(" ");
    }
    else if (block.type === "p") intro = plain(block.html);
  }
  if (steps.length !== 9) {
    console.warn(`[gospelView] expected 9 steps on /gospel, found ${steps.length}; the homepage "Gospel in one view" is hidden.`);
    return null;
  }

  const acts: GospelAct[] = ACTS.map((pattern, i) => {
    const section = page.sections.find((s) => pattern.test(s.cls));
    const heading = section?.blocks.find((b) => b.type === "heading" && b.level === 2);
    const eyebrow = section?.blocks.find((b) => b.type === "eyebrow" && !/^\d{2}\s/.test(b.text));
    return {
      title: heading && heading.type === "heading" ? heading.text : "",
      eyebrow: eyebrow && eyebrow.type === "eyebrow" ? eyebrow.text : "",
      steps: steps.slice(i * 3, i * 3 + 3),
    };
  });
  return { title, intro, acts };
}
