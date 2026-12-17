import { crumbsFor } from "@/lib/crumbs";
import type { Block, CrawledPage } from "@/lib/pages";
import { slug } from "@/lib/structure";
import { breadcrumbLd, hasLd } from "@/lib/structuredData";
import { ContentsRail } from "../ContentsRail";
import { Html } from "../Html";
import { JsonLd } from "../JsonLd";
import { NextStep } from "../NextStep";
import { WoodHero } from "../../page/WoodHero";
import { Prose } from "../Prose";
import { ScriptureSpread } from "../ScriptureSpread";
import { SectionBody } from "../SectionBody";
import { SplitSection } from "../SplitSection";
import styles from "./GospelLayout.module.css";

type Quote = Extract<Block, { type: "quote" }>;
type Step = { number: string; title: string; id: string; blocks: Block[] };
type Movement = { title: string; id: string; steps: Step[]; quote: Quote | null; after: Block[] };
type Row = { number: string; title: string; html: string };

const titleCase = (text: string) => text.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

function readMovement(blocks: Block[]): Movement {
  const movement: Movement = { title: "", id: "", steps: [], quote: null, after: [] };
  let pending: { number: string; title: string } | null = null;
  for (const block of blocks) {
    if (block.type === "eyebrow") {
      const m = block.text.match(/^(\d{2})\s+(.+)$/);
      if (m) pending = { number: m[1], title: titleCase(m[2]) };
      continue;
    }
    if (block.type === "heading" && block.level === 2) {
      movement.title = block.text;
      movement.id = block.id || slug(block.text);
      if (pending) movement.steps.push({ ...pending, id: slug(pending.title), blocks: [] });
      continue;
    }
    if (block.type === "heading" && block.level === 3 && !movement.quote) {
      movement.steps.push({ number: block.number ?? "", title: block.text, id: slug(block.text), blocks: [] });
      continue;
    }
    if (block.type === "quote" && !movement.quote) {
      movement.quote = block;
      continue;
    }
    const step = movement.steps.at(-1);
    if (step && !movement.quote && block.type === "p") step.blocks.push(block);
    else movement.after.push(block);
  }
  return movement;
}

function readRows(blocks: Block[]): { title: string; intro: Block[]; rows: Row[] } {
  const rows: Row[] = [];
  const intro: Block[] = [];
  let title = "";
  for (const block of blocks) {
    if (block.type === "heading" && block.level === 2) title = block.text;
    else if (block.type === "heading") rows.push({ number: block.number ?? "", title: block.text, html: "" });
    else if (block.type === "p" && rows.length) rows[rows.length - 1].html += block.html.replace(/(<br\s*\/?>\s*)+$/i, "");
    else if (block.type === "p") intro.push(block);
  }
  return { title, intro, rows };
}

export function GospelLayout({ page }: { page: CrawledPage }) {
  const crumbs = crumbsFor(page);
  const isStory = (cls: string) => /gospel-(2nd|3rd|4th|5th)/.test(cls);
  const movements = page.sections.filter((s) => isStory(s.cls)).map((s) => readMovement(s.blocks));
  const overview = page.sections.find((s) => /gospel-6th/.test(s.cls));
  const closing = page.sections.find((s) => /newsletter/.test(s.cls));
  const others = page.sections.filter((s) => !isStory(s.cls) && s !== overview && s !== closing);
  const rail = movements.flatMap((m) => m.steps.map((s) => ({ id: s.id, label: s.title, number: s.number })));
  const view = overview ? readRows(overview.blocks) : null;
  const end = closing ? closing.blocks : [];
  const endTitle = end.find((b) => b.type === "heading");
  const endButtons = end.find((b) => b.type === "buttons");

  return (
    <>
      {!hasLd(page, "BreadcrumbList") && <JsonLd data={breadcrumbLd(page, crumbs)} />}
      <WoodHero crumbs={crumbs} hero={page.hero} />

      <div className={`container ${styles.grid}`} id="gospel-explained">
        <ContentsRail items={rail} label="The Gospel, step by step" />

        <div className={styles.story}>
          {movements.map((movement) => (
            <section key={movement.id} className={styles.movement} aria-labelledby={movement.id}>
              <h2 id={movement.id} className={styles.h2}>
                {movement.title}
              </h2>
              <ol className={styles.steps}>
                {movement.steps.map((step) => {
                  const [first, ...rest] = step.blocks;
                  const statement = first && first.type === "p" && first.tone === "strong" ? first : null;
                  return (
                    <li key={step.id} id={step.id} className={styles.step}>
                      <span className={styles.number} aria-hidden="true">
                        {step.number}
                      </span>
                      <div>
                        <h3 className={styles.h3}>{step.title}</h3>
                        {statement && <Html as="p" html={statement.html} className={styles.statement} />}
                        <Prose blocks={statement ? rest : step.blocks} />
                      </div>
                    </li>
                  );
                })}
              </ol>
              {movement.quote && (
                <div className={styles.verse}>
                  <ScriptureSpread verse={movement.quote.html} cite={movement.quote.cite} />
                </div>
              )}
              {movement.after.length > 0 && (
                <div className={styles.after}>
                  <Prose blocks={movement.after} />
                </div>
              )}
            </section>
          ))}
        </div>
      </div>

      {view && (
        <section className={styles.view} aria-labelledby="gospel-one-view">
          <div className={`container ${styles.viewInner}`}>
            <div>
              <h2 id="gospel-one-view">{view.title}</h2>
              <Prose blocks={view.intro} tone="navy" />
            </div>
            <ol className={styles.rows}>
              {view.rows.map((row) => (
                <li key={row.number + row.title}>
                  <span className={styles.rowNumber} aria-hidden="true">
                    {row.number}
                  </span>
                  <span className={styles.rowTitle}>{row.title}</span>
                  <Html html={row.html} className={styles.rowText} />
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {others.map((section, i) => {
        const heading = section.blocks.find((b) => b.type === "heading" && b.level === 2);
        const title = heading && heading.type === "heading" ? heading.text : undefined;
        return (
          <SplitSection key={i} title={title} id={title ? slug(title) : undefined}>
            <SectionBody blocks={section.blocks.filter((b) => b !== heading)} />
          </SplitSection>
        );
      })}

      {endTitle && endTitle.type === "heading" && (
        <NextStep title={endTitle.text} buttons={endButtons && endButtons.type === "buttons" ? endButtons.items : []}>
          <Prose blocks={end.filter((b) => b.type === "p")} />
        </NextStep>
      )}
    </>
  );
}
