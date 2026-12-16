(async () => {
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "IFRAME", "FORM", "INPUT", "TEXTAREA", "SELECT", "BUTTON", "TEMPLATE", "VIDEO", "CANVAS", "LINK", "META"]);
  const BLOCK_TAGS = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "BLOCKQUOTE", "IMG", "FIGURE", "TABLE", "DETAILS", "HR", "DIV", "SECTION", "ARTICLE", "HEADER", "ASIDE", "FIGCAPTION", "NAV"]);
  const normHref = (h) => (h ? h.replace(/^https?:\/\/(www\.)?comeseewhy\.com/, "") || "/" : "");
  const esc = (s) => s.replace(/[<>&]/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[ch]);
  const clean = (s) => s.replace(/\s+/g, " ").trim();
  const clsOf = (el) => (typeof el.className === "string" ? el.className : "");
  const isHidden = (el) =>
    /display:\s*none/.test(el.getAttribute("style") || "") ||
    el.hasAttribute("hidden") ||
    /(^|\s)(hide|hidden|w-condition-invisible|sr-only|visually-hidden)(\s|$)/.test(clsOf(el));
  const isToc = (el) => /toc|sticky-menu|aside-label|table-of-contents/i.test(clsOf(el));

  const inline = (node) => {
    let out = "";
    for (const c of node.childNodes) {
      if (c.nodeType === 3) {
        out += esc(c.textContent);
        continue;
      }
      if (c.nodeType !== 1 || SKIP.has(c.tagName) || isHidden(c)) continue;
      const t = c.tagName;
      const inner = inline(c);
      if (t === "A") out += `<a href="${normHref(c.getAttribute("href")).replace(/"/g, "&quot;")}">${inner}</a>`;
      else if (t === "STRONG" || t === "B") out += `<strong>${inner}</strong>`;
      else if (t === "EM" || t === "I") out += `<em>${inner}</em>`;
      else if (t === "BR") out += "<br>";
      else if (t === "CODE" || t === "SUP" || t === "SUB") out += `<${t.toLowerCase()}>${inner}</${t.toLowerCase()}>`;
      else out += inner;
    }
    return out;
  };

  const hasBlockChild = (el) => [...el.children].some((c) => BLOCK_TAGS.has(c.tagName) || (c.tagName === "A" && hasBlockChild(c)));

  const cardFrom = (el) => {
    const h = el.querySelector("h2,h3,h4,h5,h6");
    if (!h) return null;
    const a = el.tagName === "A" ? el : el.querySelector("a[href]");
    const img = el.querySelector("img");
    const texts = [...el.querySelectorAll("p,div,span")]
      .filter((p) => !p.children.length && !h.contains(p) && !(a && a !== el && a.contains(p)) && !isHidden(p))
      .map((p) => clean(p.textContent))
      .filter((t) => t && t !== clean(h.textContent));
    return {
      title: clean(h.textContent),
      body: [...new Set(texts)].join(" · ").slice(0, 400),
      href: a ? normHref(a.getAttribute("href")) : "",
      cta: a && a !== el ? clean(a.textContent) : "",
      image: img ? { src: img.getAttribute("src"), alt: img.getAttribute("alt") || "" } : null,
    };
  };

  const isCardGrid = (el) => {
    const kids = [...el.children].filter((c) => !SKIP.has(c.tagName) && !isHidden(c));
    if (kids.length < 2) return false;
    const withHead = kids.filter((k) => k.querySelector("h2,h3,h4,h5,h6") && (k.tagName === "A" || k.querySelector("a[href]")));
    return withHead.length >= 2 && withHead.length >= kids.length * 0.6 && kids.every((k) => k.querySelectorAll("h2,h3,h4,h5,h6").length <= 2 && k.querySelectorAll("p").length <= 4);
  };

  const walk = (el, blocks) => {
    for (const c of el.children) {
      if (SKIP.has(c.tagName) || isHidden(c) || isToc(c)) continue;
      const t = c.tagName;
      const cls = clsOf(c);
      if (/breadcrumb/.test(cls) && !/breadcrumb-(link|divider)/.test(cls)) {
        const items = [...c.querySelectorAll("a, .breadcrumb-link")]
          .map((a) => ({ label: clean(a.textContent), href: a.tagName === "A" ? normHref(a.getAttribute("href")) : "" }))
          .filter((i) => i.label);
        blocks.push({ type: "breadcrumb", items });
        continue;
      }
      if (/^H[1-6]$/.test(t)) {
        const text = clean(c.textContent);
        if (text) blocks.push({ type: "heading", level: +t[1], text, id: c.id || undefined });
        continue;
      }
      if (t === "P") {
        const html = clean(inline(c));
        if (html) blocks.push({ type: "p", html, cls: cls || undefined });
        continue;
      }
      if (t === "UL" || t === "OL") {
        const items = [...c.children].filter((li) => li.tagName === "LI" && !isHidden(li)).map((li) => clean(inline(li))).filter(Boolean);
        if (items.length) blocks.push({ type: "list", ordered: t === "OL", items });
        continue;
      }
      if (t === "BLOCKQUOTE") {
        blocks.push({ type: "quote", html: clean(inline(c)) });
        continue;
      }
      if (t === "IMG") {
        blocks.push({ type: "image", src: c.getAttribute("src"), alt: c.getAttribute("alt") || "" });
        continue;
      }
      if (t === "HR") {
        blocks.push({ type: "hr" });
        continue;
      }
      if (t === "DETAILS") {
        const s = c.querySelector("summary");
        const body = [];
        walk(c, body);
        blocks.push({ type: "faq", q: clean(s?.textContent || ""), blocks: body });
        continue;
      }
      if (t === "SUMMARY") continue;
      if (t === "TABLE") {
        blocks.push({ type: "table", rows: [...c.querySelectorAll("tr")].map((tr) => [...tr.children].map((td) => clean(inline(td)))) });
        continue;
      }
      if (t === "A") {
        if (c.querySelector("h1,h2,h3,h4,h5,h6")) {
          const card = cardFrom(c);
          if (card) blocks.push({ type: "cards", items: [card] });
          continue;
        }
        const text = clean(c.textContent);
        if (!text) continue;
        const btn = { label: text, href: normHref(c.getAttribute("href")) };
        const last = blocks[blocks.length - 1];
        if (last && last.type === "buttons") last.items.push(btn);
        else blocks.push({ type: "buttons", items: [btn] });
        continue;
      }
      if (isCardGrid(c)) {
        const items = [...c.children].filter((k) => !isHidden(k)).map(cardFrom).filter(Boolean);
        if (items.length) {
          blocks.push({ type: "cards", items });
          continue;
        }
      }
      if (!hasBlockChild(c)) {
        const anchors = [...c.querySelectorAll("a[href]")];
        const text = clean(c.textContent);
        if (!text) continue;
        if (anchors.length >= 2 && anchors.map((a) => clean(a.textContent)).join("").length >= text.replace(/\s/g, "").length * 0.6) {
          blocks.push({ type: "links", items: anchors.map((a) => ({ label: clean(a.textContent), href: normHref(a.getAttribute("href")) })) });
          continue;
        }
        blocks.push({ type: "text", html: clean(inline(c)), cls: cls || undefined });
        continue;
      }
      const group = { type: "group", cls, id: c.id || undefined, blocks: [] };
      walk(c, group.blocks);
      if (group.blocks.length) blocks.push(group);
    }
  };

  const flatten = (blocks) => {
    const out = [];
    for (const b of blocks) {
      if (b.type === "group") {
        if (b.id) out.push({ type: "anchor", id: b.id });
        out.push(...flatten(b.blocks));
      } else {
        if (b.type === "faq") b.blocks = flatten(b.blocks);
        out.push(b);
      }
    }
    const merged = [];
    for (const b of out) {
      const l = merged[merged.length - 1];
      if (b.type === "cards" && l && l.type === "cards") l.items.push(...b.items);
      else if (b.type === "buttons" && l && l.type === "buttons") l.items.push(...b.items);
      else merged.push(b);
    }
    return merged;
  };

  const dedupe = (sections) => {
    const seenH = new Set();
    const seenP = new Set();
    for (const s of sections) {
      const keep = [];
      let skipping = false;
      for (const b of s.blocks) {
        if (b.type === "heading") {
          const k = `${b.level}|${b.text}`;
          if (seenH.has(k) && b.level > 1) {
            skipping = true;
            continue;
          }
          seenH.add(k);
          skipping = false;
          keep.push(b);
          continue;
        }
        if (skipping) continue;
        if (b.type === "p") {
          if (seenP.has(b.html)) continue;
          seenP.add(b.html);
        }
        keep.push(b);
      }
      s.blocks = keep;
    }
    return sections.filter((s) => s.blocks.length);
  };

  const extract = async (path) => {
    const d = new DOMParser().parseFromString(await (await fetch(path || "/")).text(), "text/html");
    const main = d.querySelector("main") || d.body;
    let sections = [];
    for (const s of main.children) {
      const cls = clsOf(s);
      if (/navbar|w-nav/.test(cls) || s.tagName === "FOOTER" || s.tagName === "NAV" || SKIP.has(s.tagName) || isHidden(s)) continue;
      const blocks = [];
      walk(s, blocks);
      const flat = flatten(blocks);
      if (flat.length) sections.push({ kind: s.tagName.toLowerCase(), cls, id: s.id || undefined, blocks: flat });
    }
    sections = dedupe(sections);
    const jsonld = [...d.querySelectorAll('script[type="application/ld+json"]')]
      .map((s) => {
        try {
          return JSON.parse(s.textContent);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    return {
      path: path || "/",
      title: d.title,
      description: d.querySelector("meta[name=description]")?.content || "",
      ogImage: d.querySelector('meta[property="og:image"]')?.content || "",
      jsonld,
      sections,
    };
  };

  const sitemap = await (await fetch("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(/^https:\/\/www\.comeseewhy\.com/, "")).filter(Boolean);
  const pages = [];
  for (const p of paths) {
    pages.push(await extract(p));
    console.log(`crawled ${pages.length}/${paths.length} ${p}`);
  }
  const json = JSON.stringify({ crawledAt: new Date().toISOString(), source: "https://www.comeseewhy.com", pages });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  a.download = "comeseewhy-crawl.json";
  document.body.append(a);
  a.click();
  a.remove();
})();
