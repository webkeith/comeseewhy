import { crumbsFor } from "@/lib/crumbs";
import type { Block, CrawledPage } from "@/lib/pages";
import { slug, splitPairs } from "@/lib/structure";
import { breadcrumbLd, faqLd, hasLd } from "@/lib/structuredData";
import { JsonLd } from "../JsonLd";
import { NextStep } from "../NextStep";
import { PageIntro } from "../PageIntro";
import { Prose } from "../Prose";
import { QuestionList } from "../QuestionList";
import { SectionBody } from "../SectionBody";
import styles from "./MissionLayout.module.css";

const headingOf = (blocks: Block[]) => {
  const h = blocks.find((b) => b.type === "heading" && b.level === 2);
  return h && h.type === "heading" ? h : null;
};

const answer = (blocks: Block[]) => blocks.map((b) => (b.type === "p" ? b.html.replace(/<[^>]+>/g, "") : "")).join(" ").trim();

export function MissionLayout({ page }: { page: CrawledPage }) {
  const crumbs = crumbsFor(page);
  const closing = page.sections.find((s) => /newsletter/.test(s.cls));
  const sections = page.sections.filter((s) => s !== closing);
  const faqSection = sections.find((s) => /faq/.test(s.cls));
  const faq = faqSection ? splitPairs(faqSection.blocks.filter((b) => b.type !== "heading")) : null;
  const questions = faq ? faq.pairs.filter((p) => p.term.endsWith("?")) : [];
  const end = closing?.blocks ?? [];
  const endHeading = headingOf(end);
  const endButtons = end.find((b) => b.type === "buttons");

  return (
    <>
      {!hasLd(page, "BreadcrumbList") && <JsonLd data={breadcrumbLd(page, crumbs)} />}
      {questions.length > 0 && !hasLd(page, "FAQPage") && <JsonLd data={faqLd(questions.map((p) => ({ q: p.term, a: answer(p.body) })))} />}
      <PageIntro crumbs={crumbs} hero={page.hero} width="reading" />

      <div className={styles.page}>
        {sections.map((section, i) => {
          const heading = headingOf(section.blocks);
          const rest = section.blocks.filter((b) => b !== heading);
          const id = heading ? slug(heading.text) : `section-${i}`;
          const navy = /dark|navy/.test(section.cls);

          if (section === faqSection && faq && questions.length > 0) {
            return (
              <section key={i} className={styles.statement} aria-labelledby={id}>
                <div className={`container ${styles.inner}`}>
                  <h2 id={id}>{heading?.text}</h2>
                  <Prose blocks={faq.before} />
                  <QuestionList items={questions.map((p) => ({ q: p.term, a: <Prose blocks={p.body} /> }))} />
                  <SectionBody blocks={faq.after} />
                </div>
              </section>
            );
          }

          return (
            <section key={i} className={styles.statement} data-tone={navy ? "navy" : undefined} aria-labelledby={id}>
              <div className={`container ${styles.inner}`}>
                {navy && <div className={styles.light} aria-hidden="true" />}
                <h2 id={id}>{heading?.text}</h2>
                <SectionBody blocks={rest} tone={navy ? "navy" : "ivory"} columns={1} />
              </div>
            </section>
          );
        })}
      </div>

      {endHeading && (
        <NextStep title={endHeading.text} buttons={endButtons && endButtons.type === "buttons" ? endButtons.items : []}>
          <Prose blocks={end.filter((b) => b.type === "p")} />
        </NextStep>
      )}
    </>
  );
}
