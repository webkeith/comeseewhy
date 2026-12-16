import { crumbsFor } from "@/lib/crumbs";
import { getPage, type Block, type CrawledPage } from "@/lib/pages";
import { groupBy } from "@/lib/structure";
import { breadcrumbLd, hasLd } from "@/lib/structuredData";
import { Html } from "../Html";
import { JsonLd } from "../JsonLd";
import { PageIntro } from "../PageIntro";
import { Prose } from "../Prose";
import { SplitSection } from "../SplitSection";
import styles from "./DocumentLayout.module.css";

const plainTone = (block: Block): Block => (block.type === "p" && block.tone === "lead" ? { type: "p", html: block.html } : block);

export function DocumentLayout({ page }: { page: CrawledPage }) {
  const crumbs = crumbsFor(page);
  const { intro, groups } = groupBy(page.sections.flatMap((s) => s.blocks).map(plainTone), 2);
  const status = getPage("/lumen")?.hero.lead.find((p) => p.tone === "note");

  return (
    <>
      {!hasLd(page, "BreadcrumbList") && <JsonLd data={breadcrumbLd(page, crumbs)} />}
      <PageIntro crumbs={crumbs} hero={page.hero} title={page.hero.title || page.title}>
        {status && <Html as="p" html={status.html} className={styles.status} />}
      </PageIntro>

      <article className={styles.document}>
        {intro.length > 0 && (
          <SplitSection size="document">
            <Prose blocks={intro} />
          </SplitSection>
        )}
        {groups.map((group) => (
          <SplitSection key={group.id} title={group.heading?.text} id={group.id} size="document">
            <Prose blocks={group.blocks} />
          </SplitSection>
        ))}
      </article>
    </>
  );
}
