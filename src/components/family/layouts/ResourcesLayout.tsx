import { crumbsFor } from "@/lib/crumbs";
import type { Block, Card, CrawledPage } from "@/lib/pages";
import { breadcrumbLd, hasLd } from "@/lib/structuredData";
import { JsonLd } from "../JsonLd";
import { NextStep } from "../NextStep";
import { PageIntro } from "../PageIntro";
import { Prose } from "../Prose";
import { SectionBody } from "../SectionBody";
import { SplitSection } from "../SplitSection";
import styles from "./ResourcesLayout.module.css";

const headingOf = (blocks: Block[]) => {
  const h = blocks.find((b) => b.type === "heading" && b.level === 2);
  return h && h.type === "heading" ? h : null;
};

const shelfFor = (card: Card): string => {
  const text = `${card.cta} ${card.title}`;
  if (/bible/i.test(text)) return "#section-bibles";
  if (/book|learn/i.test(text)) return "#section-time";
  if (/tool|practical/i.test(text)) return "#section-tools";
  return "";
};

export function ResourcesLayout({ page }: { page: CrawledPage }) {
  const crumbs = crumbsFor(page);
  const [chooser, ...sections] = page.sections;
  const closing = sections.find((s) => /newsletter/.test(s.cls));
  const shelves = sections.filter((s) => s !== closing);
  const chooserHeading = headingOf(chooser.blocks);
  const end = closing?.blocks ?? [];
  const endHeading = headingOf(end);
  const endButtons = end.find((b) => b.type === "buttons");

  return (
    <>
      {!hasLd(page, "BreadcrumbList") && <JsonLd data={breadcrumbLd(page, crumbs)} />}
      <PageIntro crumbs={crumbs} hero={page.hero} />

      <section className={styles.chooser} aria-labelledby="resources-start">
        <div className="container">
          <h2 id="resources-start">{chooserHeading?.text}</h2>
          <SectionBody blocks={chooser.blocks.filter((b) => b.type === "cards")} columns={2} hrefFor={shelfFor} />
        </div>
      </section>

      {shelves.map((section, i) => {
        const heading = headingOf(section.blocks);
        const navy = /dark|navy/.test(section.cls);
        return (
          <div key={i} id={section.cls} className={styles.shelf}>
            <SplitSection title={heading?.text} id={`${section.cls}-title`} tone={navy ? "navy" : "ivory"}>
              <SectionBody blocks={section.blocks.filter((b) => b !== heading)} tone={navy ? "navy" : "ivory"} columns={1} />
            </SplitSection>
          </div>
        );
      })}

      {endHeading && (
        <NextStep title={endHeading.text} buttons={endButtons && endButtons.type === "buttons" ? endButtons.items : []}>
          <Prose blocks={end.filter((b) => b.type === "p")} />
        </NextStep>
      )}
    </>
  );
}
