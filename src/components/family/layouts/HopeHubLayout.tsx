import { crumbsFor } from "@/lib/crumbs";
import type { Block, CrawledPage } from "@/lib/pages";
import { slug } from "@/lib/structure";
import { breadcrumbLd, hasLd } from "@/lib/structuredData";
import { JsonLd } from "../JsonLd";
import { WoodHero } from "../../page/WoodHero";
import { Prose } from "../Prose";
import { SectionBody } from "../SectionBody";
import { SplitSection } from "../SplitSection";
import { SupportNote } from "../SupportNote";
import styles from "./HopeHubLayout.module.css";

const headingOf = (blocks: Block[]) => {
  const h = blocks.find((b) => b.type === "heading" && b.level === 2);
  return h && h.type === "heading" ? h : null;
};

export function HopeHubLayout({ page }: { page: CrawledPage }) {
  const crumbs = crumbsFor(page);

  return (
    <>
      {!hasLd(page, "BreadcrumbList") && <JsonLd data={breadcrumbLd(page, crumbs)} />}
      <WoodHero crumbs={crumbs} hero={page.hero} />

      {page.sections.map((section, i) => {
        const heading = headingOf(section.blocks);
        const rest = section.blocks.filter((b) => b !== heading);
        const id = section.id || (heading ? slug(heading.text) : `section-${i}`);
        const directory = rest.find((b) => b.type === "cards" && b.items.length >= 12);

        if (directory) {
          return (
            <section key={i} id={section.id} className={styles.directory} aria-labelledby={`${id}-title`}>
              <div className="container">
                <div className={styles.directoryHead}>
                  <h2 id={`${id}-title`}>{heading?.text}</h2>
                  <Prose blocks={rest.filter((b) => b.type === "p")} />
                </div>
                <SectionBody blocks={[directory]} columns={3} thumbs sort />
              </div>
            </section>
          );
        }

        if (/tools/.test(section.cls)) {
          return (
            <section key={i} className={styles.support} aria-labelledby={id}>
              <div className="container">
                <SupportNote>
                  <h2 id={id}>{heading?.text}</h2>
                  <Prose blocks={rest} />
                </SupportNote>
              </div>
            </section>
          );
        }

        const navy = /dark|navy/.test(section.cls);
        return (
          <SplitSection key={i} title={heading?.text} id={id} tone={navy ? "navy" : "ivory"}>
            <SectionBody blocks={rest} tone={navy ? "navy" : "ivory"} columns={1} />
          </SplitSection>
        );
      })}
    </>
  );
}
