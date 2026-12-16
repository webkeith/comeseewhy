import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const input = resolve(root, process.argv[2] ?? "content-source/comeseewhy-crawl.json");
const raw = JSON.parse(readFileSync(input, "utf8"));
const plan = await import(resolve(root, "content-source/image-plan.mjs"));
const prompts = [];

const slotFile = (slot) => slot.replace(/^\//, "").replace(/[:/]+/g, "--").replace(/[^a-z0-9-]+/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").toLowerCase();
function localOverride(slot) {
  for (const ext of ["webp", "jpg", "jpeg", "png", "avif", "svg"]) {
    const file = `${slotFile(slot)}.${ext}`;
    if (existsSync(resolve(root, "public/images/generated", file))) return `/images/generated/${file}`;
  }
  return null;
}
function addPrompt(slot, kind, page, subject, extra = {}) {
  const size = plan.sizes[kind];
  prompts.push({
    slot,
    file: `public/images/generated/${slotFile(slot)}.webp`,
    page,
    kind,
    size: `${size.width}x${size.height} (${size.aspect})`,
    prompt: `${plan.style.prefix}. Subject: ${subject}. People: ${plan.style.people}. Aspect ratio ${size.aspect}.`,
    negative: plan.style.negative,
    ...extra,
  });
}

const DROP_TEXT = /(^|\s)lv-(bar|toolbar|halo|starters|sr|compose-bottom)\b/;
const DECORATIVE_IMG = /brush-bg/;

const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const toText = (html) => decode(html.replace(/<[^>]+>/g, "")).trim();
const spaceInline = (html) =>
  html
    .replace(/\s*↗/g, "")
    .replace(/\b(Day \d+)(?=[A-Z])/g, "$1: ")
    .replace(/([^\s>(“"'])(<a\s)/g, "$1 $2")
    .replace(/(<\/a>)(?=[A-Z])/g, "$1 ");
const fixJoined = (s) => s.replace(/([a-z.?!’”])([A-Z])/g, (m, a, b) => (/[.?!]/.test(a) ? `${a} ${b}` : m));

function familyOf(path) {
  if (path.startsWith("/learn/")) return "learn";
  if (path.startsWith("/hope/")) return "hope";
  if (path.startsWith("/blogs/")) return "blog";
  return "page";
}

function textKind(cls = "") {
  if (/text-style-tagline|kicker|eyebrow|jump-label|quote-label/.test(cls)) return "eyebrow";
  if (/steps-number|step-number/.test(cls)) return "stepNumber";
  if (/steps-title/.test(cls)) return "stepTitle";
  if (/quotes-heading/.test(cls)) return "scripture";
  if (/text-size-tiny/.test(cls)) return "cite";
  if (/text-weight-(semibold|bold|medium)/.test(cls)) return "strong";
  if (/text-size-medium|text-size-large/.test(cls)) return "lead";
  if (/text-size-small|is-gold/.test(cls)) return "note";
  return "text";
}

function normalizeBlocks(blocks) {
  const out = [];
  let pendingStep = null;

  for (const b of blocks) {
    if (b.type === "anchor") {
      if (b.id && !b.id.startsWith("w-node") && !b.id.startsWith("lv-")) out.push({ type: "anchor", id: b.id });
      continue;
    }
    if (b.type === "image") {
      if (!b.src || DECORATIVE_IMG.test(b.src)) continue;
      out.push({ type: "image", src: b.src, alt: b.alt ?? "", variant: plan.smallImages.test(b.src) ? "icon" : undefined });
      continue;
    }
    if (b.type === "buttons") {
      const items = b.items.filter((i) => i.href && i.href !== "#" && i.label).map((i) => ({ label: i.label.replace(/\s*↗$/, ""), href: i.href }));
      if (items.length) out.push({ type: "buttons", items });
      continue;
    }
    if (b.type === "links") {
      const items = b.items.filter((i) => i.href && i.href !== "#" && i.label);
      if (items.length) out.push({ type: "links", items });
      continue;
    }
    if (b.type === "cards") {
      const items = b.items
        .filter((i) => i.title)
        .map((i) => {
          let cta = i.cta && i.cta.length <= 40 && !i.cta.startsWith(i.title) ? i.cta : "";
          let body = i.body && i.body !== i.title ? i.body.replace(/(\s*·\s*)?[→↗]\s*$/, "").replace(/\s*·\s*$/, "").trim() : "";
          const parts = body.split(" · ");
          const last = parts.at(-1) ?? "";
          if (parts.length > 1 && last.length <= 40 && !/[.?!]$/.test(last) && /^(Explore|Read|Find|About|Learn|See|Start|Open|Visit|Go|Watch|Meet)\b/.test(last)) {
            cta = cta || last;
            body = parts.slice(0, -1).join(" · ");
          }
          return {
            title: decode(i.title),
            body: decode(body),
            href: i.href && i.href !== "#" ? i.href : "",
            cta: decode(cta),
            image: i.image && i.image.src && !DECORATIVE_IMG.test(i.image.src) ? i.image : null,
          };
        });
      if (items.length) out.push({ type: "cards", items });
      continue;
    }
    if (b.type === "heading") {
      const text = fixJoined(decode(b.text));
      if (pendingStep) {
        out.push({ type: "heading", level: 3, text, number: pendingStep, id: b.id });
        pendingStep = null;
      } else out.push({ type: "heading", level: b.level, text, id: b.id });
      continue;
    }
    if (b.type === "text" || b.type === "p") {
      const html = b.html ?? "";
      if (!html || DROP_TEXT.test(b.cls ?? "")) continue;
      const kind = textKind(b.cls);
      if (kind === "stepNumber") {
        pendingStep = toText(html);
        continue;
      }
      if (kind === "stepTitle") {
        out.push({ type: "heading", level: 3, text: fixJoined(toText(html)), number: pendingStep ?? undefined });
        pendingStep = null;
        continue;
      }
      if (kind === "scripture") {
        out.push({ type: "quote", html, cite: "" });
        continue;
      }
      if (kind === "cite") {
        const last = out[out.length - 1];
        if (last && last.type === "quote" && !last.cite) {
          last.cite = html;
          continue;
        }
        out.push({ type: "p", html, tone: "note" });
        continue;
      }
      if (kind === "eyebrow") {
        out.push({ type: "eyebrow", text: toText(html) });
        continue;
      }
      out.push({ type: "p", html, tone: kind === "text" ? undefined : kind });
      continue;
    }
    if (b.type === "quote") {
      out.push({ type: "quote", html: b.html, cite: "" });
      continue;
    }
    if (b.type === "faq") {
      out.push({ type: "faq", q: b.q, blocks: normalizeBlocks(b.blocks) });
      continue;
    }
    if (b.type === "list") {
      out.push({ ...b, items: b.items.map(spaceInline) });
      continue;
    }
    if (b.type === "heading" || b.type === "table" || b.type === "hr" || b.type === "breadcrumb") {
      out.push(b);
      continue;
    }
    out.push(b);
  }
  return out;
}

function splitHero(section) {
  const hero = { breadcrumb: null, eyebrow: "", title: "", lead: [], buttons: [], image: null };
  const rest = [];
  let seenTitle = false;
  for (const b of section.blocks) {
    if (b.type === "breadcrumb" && !hero.breadcrumb) hero.breadcrumb = b.items;
    else if (b.type === "eyebrow" && !seenTitle && !hero.eyebrow) hero.eyebrow = b.text;
    else if (b.type === "heading" && b.level === 1 && !seenTitle) {
      hero.title = b.text;
      seenTitle = true;
    } else if (b.type === "p" && seenTitle && !hero.buttons.length && hero.lead.length < 3) hero.lead.push(b);
    else if (b.type === "buttons" && seenTitle && !hero.buttons.length) hero.buttons = b.items;
    else if (b.type === "p" && seenTitle && hero.buttons.length && b.tone === "note") hero.lead.push(b);
    else if (b.type === "image" && !hero.image) hero.image = { src: b.src, alt: b.alt };
    else if (b.type === "anchor") continue;
    else rest.push(b);
  }
  return { hero, rest };
}

function lumenPage(p) {
  const blocks = normalizeBlocks(p.sections[0]?.blocks ?? []);
  const explore = blocks.find((b) => b.type === "buttons");
  const disclaimer = blocks.find((b) => b.type === "p" && /AI guide, not divine revelation/.test(b.html));
  const intro = blocks.find((b) => b.type === "p" && /honest questions, Scripture in context/.test(b.html));
  const status = p.description.match(/^[^.]*\.[^.]*\./)?.[0] ?? p.description;
  return {
    path: p.path,
    family: "page",
    title: p.title.replace(/\s*\|\s*Come See Why\s*$/, ""),
    description: p.description,
    ogImage: p.ogImage || null,
    jsonld: p.jsonld,
    hero: {
      breadcrumb: null,
      eyebrow: "Meet Lumen",
      title: "Jesus is the Light. Lumen is a guide.",
      lead: [...(intro ? [intro] : []), { type: "p", html: status, tone: "note" }],
      buttons: [
        { label: "How Lumen Works", href: "/how-lumen-works" },
        { label: "Lumen Privacy", href: "/lumen-privacy" },
      ],
      image: null,
    },
    toc: [],
    sections: [
      {
        cls: "lumen-status",
        blocks: [
          { type: "eyebrow", text: "Keep exploring" },
          { type: "heading", level: 2, text: "While Lumen is in development" },
          { type: "p", html: status, tone: "lead" },
          ...(explore ? [explore] : []),
          ...(disclaimer ? [{ ...disclaimer, tone: "note" }] : []),
        ],
      },
    ],
  };
}

function applyImagePlan(path, family, hero, sections) {
  const slug = path.split("/").pop();
  if (family === "learn" || family === "hope") {
    const subject = (family === "learn" ? plan.learnSubjects : plan.hopeSubjects)[slug];
    const slot = `hero:${path}`;
    const local = localOverride(slot);
    hero.image = local ? { src: local, alt: "" } : null;
    if (subject) addPrompt(slot, "hero", path, subject, { done: Boolean(local), alt: subject, reason: "All 82 articles shared one stock worship photo from a Webflow template." });
  }
  if (family === "blog") {
    for (const sec of sections) {
      const idx = sec.blocks.findIndex((b) => b.type === "image");
      if (idx >= 0) {
        const [img] = sec.blocks.splice(idx, 1);
        hero.image = { src: img.src, alt: img.alt || hero.title };
        break;
      }
    }
  }
  const heroReplacement = plan.replacements[`hero:${path}`];
  if (heroReplacement) {
    const slot = `hero:${path}`;
    const local = localOverride(slot);
    if (local) hero.image = { src: local, alt: "" };
    addPrompt(slot, "hero", path, heroReplacement.subject, { done: Boolean(local), alt: heroReplacement.subject, reason: heroReplacement.reason });
  }
  for (const sec of sections) {
    for (const b of sec.blocks) {
      if (b.type !== "cards") continue;
      for (const card of b.items) {
        const iconName = plan.iconByTitle[card.title];
        const smallIcon = card.image && plan.smallImages.test(card.image.src);
        if (plan.iconCardPages.has(path) && iconName && !plan.iconCardKeepPhoto.has(card.title) && (smallIcon || path === "/testimonials")) {
          card.icon = iconName;
          card.image = null;
          continue;
        }
        if (smallIcon) {
          card.icon = iconName ?? "Sparkles";
          card.image = null;
          continue;
        }
        const key = `card:${path}:${card.title}`;
        const rep = plan.replacements[key];
        if (rep) {
          const local = localOverride(key);
          if (local) card.image = { src: local, alt: "" };
          addPrompt(key, "card", path, rep.subject, { done: Boolean(local), alt: rep.subject, reason: rep.reason });
        }
      }
    }
  }
}

const pages = raw.pages.map((p) => {
  const family = familyOf(p.path);
  let sections = p.sections
    .map((s) => ({ cls: (s.cls ?? "").split(" ")[0], id: s.id, blocks: normalizeBlocks(s.blocks) }))
    .filter((s) => s.blocks.length);

  if (p.path === "/lumen") return lumenPage(p);

  const firstWithTitle = sections.findIndex((s) => s.blocks.some((b) => b.type === "heading" && b.level === 1));
  let hero = null;
  if (firstWithTitle === 0) {
    const split = splitHero(sections[0]);
    hero = split.hero;
    sections[0] = { ...sections[0], blocks: split.rest };
    sections = sections.filter((s) => s.blocks.length);
  }

  if (!hero) {
    const h1 = sections.flatMap((s) => s.blocks).find((b) => b.type === "heading" && b.level === 1);
    hero = { breadcrumb: null, eyebrow: "", title: h1?.text ?? p.title.replace(/\s*\|\s*Come See Why$/, ""), lead: [], buttons: [], image: null };
    if (h1) sections = sections.map((s) => ({ ...s, blocks: s.blocks.filter((b) => b !== h1) }));
  }

  applyImagePlan(p.path, family, hero, sections);

  const toc =
    family === "page"
      ? []
      : sections
          .flatMap((s) => s.blocks)
          .filter((b) => b.type === "heading" && b.level === 2)
          .map((b, i) => {
            b.id = b.id || `section-${i + 1}`;
            return { id: b.id, text: b.text };
          });

  return {
    path: p.path,
    family,
    title: p.title.replace(/\s*\|\s*Come See Why\s*$/, ""),
    description: p.description,
    ogImage: p.ogImage || null,
    jsonld: p.jsonld,
    hero,
    toc,
    sections,
  };
});

const clusterHubs = ["/learn/does-god-exist", "/learn/jesus-history", "/learn/bible-reliability", "/learn/science-faith", "/learn/faith-basics"];
const byPath = new Map(pages.map((pg) => [pg.path, pg]));
const linksIn = (pg) => {
  const found = new Set();
  const walk = (blocks) => {
    for (const b of blocks) {
      const html = [b.html, ...(b.type === "list" ? b.items : [])].filter(Boolean).join(" ");
      for (const m of html.matchAll(/href="(\/learn\/[^"#?]+)"/g)) found.add(m[1]);
      if (["cards", "buttons", "links"].includes(b.type)) for (const i of b.items) if (i.href?.startsWith("/learn/")) found.add(i.href.split("#")[0]);
      if (b.type === "faq") walk(b.blocks);
    }
  };
  for (const sec of pg.sections) walk(sec.blocks);
  return [...found];
};
const clusters = clusterHubs.map((hub) => {
  const pg = byPath.get(hub);
  const members = linksIn(pg).filter((m) => !clusterHubs.includes(m) && m !== "/learn/who-is-jesus" && byPath.has(m));
  return { hub, title: pg.hero.title, members };
});
for (const c of clusters) {
  for (const m of [c.hub, ...c.members]) {
    const pg = byPath.get(m);
    if (pg && !pg.cluster) pg.cluster = c.hub;
  }
}
for (const pg of pages) if (pg.family === "learn" && !pg.cluster) pg.cluster = "/learn/faith-basics";

writeFileSync(resolve(root, "src/content/pages.json"), JSON.stringify({ source: raw.source, crawledAt: raw.crawledAt, pages }));
writeFileSync(resolve(root, "src/content/clusters.json"), JSON.stringify(clusters.map((c) => ({ ...c, members: c.members.map((m) => ({ path: m, title: byPath.get(m).hero.title })) }))));
mkdirSync(resolve(root, "public/images/generated"), { recursive: true });
writeFileSync(resolve(root, "content-source/image-prompts.json"), JSON.stringify(prompts, null, 2));
writeFileSync(
  resolve(root, "IMAGE-PROMPTS.md"),
  [
    "# Image prompts",
    "",
    "Generated by `npm run content:normalize` from `content-source/image-plan.mjs`.",
    "Save each generated image as WebP at the listed path, then run `npm run content:normalize` and `npm run build`; the new file replaces the old image automatically.",
    "",
    "**Shared style:** " + plan.style.prefix + ".",
    "",
    "**Negative prompt (use for every image):** " + plan.style.negative + ".",
    "",
    "| Status | Count |",
    "| --- | --- |",
    `| Waiting for an image | ${prompts.filter((x) => !x.done).length} |`,
    `| Already supplied | ${prompts.filter((x) => x.done).length} |`,
    "",
    ...prompts.flatMap((x) => [
      `## ${x.done ? "✅" : "⬜"} ${x.slot}`,
      "",
      `- **Save as:** \`${x.file}\``,
      `- **Used on:** ${x.page} (${x.kind}, ${x.size})`,
      ...(x.reason ? [`- **Why replace:** ${x.reason}`] : []),
      ...(x.alt ? [`- **Alt text:** ${x.alt}`] : []),
      "",
      "```text",
      x.prompt,
      "```",
      "",
    ]),
  ].join("\n")
);
writeFileSync(resolve(root, "src/content/routes.json"), JSON.stringify(pages.map((p) => p.path)));
console.log(`normalized ${pages.length} pages, ${prompts.length} image prompts (${prompts.filter((x) => x.done).length} supplied)`);
