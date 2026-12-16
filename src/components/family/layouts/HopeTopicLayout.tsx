import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { crumbsFor } from "@/lib/crumbs";
import type { Block, CrawledPage } from "@/lib/pages";
import { answerText, groupBy, type Group } from "@/lib/structure";
import { articleLd, breadcrumbLd, faqLd } from "@/lib/structuredData";
import { SmartLink } from "../../SmartLink";
import { IndexRows } from "../IndexRows";
import { JsonLd } from "../JsonLd";
import { PageIntro } from "../PageIntro";
import { Prose } from "../Prose";
import { QuestionList } from "../QuestionList";
import { ScriptureSpread, splitVerse } from "../ScriptureSpread";
import { SupportNote } from "../SupportNote";
import styles from "./HopeTopicLayout.module.css";

type Related = { path: string; title: string };
type Kind = "passages" | "prayer" | "support" | "questions" | "sources" | "prose";

const isSupport = (b: Block) => b.type === "p" && /^\s*<strong>[^<]*(support|help)[^<]*<\/strong>/i.test(b.html);
const jumpLinks = (b: Block) =>
  b.type === "p" && /^(\s*<a href="#[^"]+">[^<]+<\/a>\s*[·|•]?\s*)+$/.test(b.html)
    ? [...b.html.matchAll(/<a href="(#[^"]+)">([^<]+)<\/a>/g)].map((m) => ({ href: m[1], label: m[2] }))
    : null;

function kindOf(group: Group): Kind {
  const title = group.heading?.text ?? "";
  const hasH3 = group.blocks.some((b) => b.type === "heading" && b.level === 3);
  if (/^(scripture and )?sources/i.test(title)) return "sources";
  if (hasH3 && group.blocks.some((b) => b.type === "quote")) return "passages";
  if (hasH3 && /^questions/i.test(title)) return "questions";
  if (/^a prayer/i.test(title)) return "prayer";
  if (/more help|more support|seek help|professional|treatment/i.test(title)) return "support";
  return "prose";
}

export function HopeTopicLayout({ page, related }: { page: CrawledPage; related: Related[] }) {
  const crumbs = crumbsFor(page);
  const { intro, groups } = groupBy(page.sections.flatMap((s) => s.blocks), 2);
  const support = intro.filter(isSupport);
  const jumps = intro.map(jumpLinks).find(Boolean) ?? null;
  const opening = intro.filter((b) => !isSupport(b) && !jumpLinks(b));
  const questions = groups
    .filter((g) => kindOf(g) === "questions")
    .flatMap((g) => groupBy(g.blocks, 3).groups)
    .map((g) => ({ q: g.heading?.text ?? "", a: answerText(g.blocks) }))
    .filter((item) => item.q && item.a);

  return (
    <>
      <JsonLd data={articleLd(page, page.hero.image?.src)} />
      <JsonLd data={breadcrumbLd(page, crumbs)} />
      {questions.length > 0 && <JsonLd data={faqLd(questions)} />}

      <article className={styles.page}>
        <PageIntro crumbs={crumbs} hero={page.hero} width="reading" />

        <div className={`container ${styles.flow}`}>
          <div className={styles.column}>
            <Prose blocks={opening} />
            {support.length > 0 && (
              <div className={styles.gap}>
                <SupportNote>
                  <Prose blocks={support} />
                </SupportNote>
              </div>
            )}
            {jumps && (
              <nav aria-label="On this page" className={styles.jumps}>
                <ul>
                  {jumps.map((j) => (
                    <li key={j.href}>
                      <a href={j.href}>
                        {j.label}
                        <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" focusable="false" />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>

          {page.hero.image && (
            <figure className={styles.photo}>
              <Image src={page.hero.image.src} alt={page.hero.image.alt} fill sizes="(min-width: 1100px) 1024px, 92vw" priority />
            </figure>
          )}

          {groups.map((group) => (
            <HopeSection key={group.id} group={group} />
          ))}
        </div>
      </article>

      {related.length > 0 && (
        <section className={styles.more} aria-labelledby="more-hope">
          <div className={`container ${styles.moreInner}`}>
            <h2 id="more-hope">More in Find Hope</h2>
            <IndexRows items={related.map((r) => ({ title: r.title, href: r.path }))} columns={2} />
            <SmartLink href="/hope" className={styles.all}>
              See every topic
              <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" focusable="false" />
            </SmartLink>
          </div>
        </section>
      )}
    </>
  );
}

function HopeSection({ group }: { group: Group }) {
  const kind = kindOf(group);
  const title = group.heading?.text ?? "";
  const heading = (
    <h2 id={group.id} className={styles.h2}>
      {title}
    </h2>
  );

  if (kind === "passages") {
    const { intro, groups } = groupBy(group.blocks, 3);
    return (
      <section className={styles.section} aria-labelledby={group.id}>
        <div className={styles.column}>
          {heading}
          <Prose blocks={intro} />
        </div>
        <div className={styles.passages}>
          {groups.map((passage) => {
            const quote = passage.blocks.find((b) => b.type === "quote");
            const notes = passage.blocks.filter((b) => b.type !== "quote");
            const parts = quote && quote.type === "quote" ? splitVerse(quote.html) : null;
            return (
              <div key={passage.id} className={styles.passage}>
                <h3 id={passage.id} className={styles.h3}>
                  {passage.heading?.text}
                </h3>
                {parts ? (
                  <ScriptureSpread verse={parts.verse} cite={parts.cite || (quote && quote.type === "quote" ? quote.cite : "")}>
                    <Prose blocks={notes} />
                  </ScriptureSpread>
                ) : (
                  <Prose blocks={notes} />
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (kind === "questions") {
    const { intro, groups } = groupBy(group.blocks, 3);
    return (
      <section className={styles.section} aria-labelledby={group.id}>
        <div className={styles.column}>
          {heading}
          <Prose blocks={intro} />
          <div className={styles.gap}>
            <QuestionList items={groups.map((g) => ({ id: g.id, q: g.heading?.text ?? "", a: <Prose blocks={g.blocks} /> }))} />
          </div>
        </div>
      </section>
    );
  }

  if (kind === "support") {
    return (
      <section className={styles.section} aria-labelledby={group.id}>
        <div className={styles.column}>
          <SupportNote>
            {heading}
            <Prose blocks={group.blocks} />
          </SupportNote>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section} data-kind={kind} aria-labelledby={group.id}>
      <div className={styles.column}>
        {heading}
        <Prose blocks={group.blocks} />
      </div>
    </section>
  );
}
