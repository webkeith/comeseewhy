import { ArrowLeft, ArrowRight } from "lucide-react";
import { clusterFor, crumbsFor } from "@/lib/crumbs";
import type { CrawledPage } from "@/lib/pages";
import { groupBy } from "@/lib/structure";
import { articleLd, breadcrumbLd } from "@/lib/structuredData";
import { SmartLink } from "../../SmartLink";
import { ContentsRail } from "../ContentsRail";
import { IndexRows } from "../IndexRows";
import { JsonLd } from "../JsonLd";
import { WoodHero } from "../../page/WoodHero";
import { Prose } from "../Prose";
import styles from "./LearnArticleLayout.module.css";

export function LearnArticleLayout({ page }: { page: CrawledPage }) {
  const crumbs = crumbsFor(page);
  const { intro, groups } = groupBy(page.sections.flatMap((s) => s.blocks), 2);
  const body = groups.filter((g) => !/^sources/i.test(g.heading?.text ?? ""));
  const sources = groups.find((g) => /^sources/i.test(g.heading?.text ?? ""));
  const rail = groups.map((g) => ({ id: g.id, label: g.heading?.text ?? "" }));

  const cluster = clusterFor(page);
  const series = cluster ? [{ path: cluster.hub, title: cluster.title }, ...cluster.members] : [];
  const at = series.findIndex((s) => s.path === page.path);
  const prev = at > 0 ? series[at - 1] : null;
  const next = at >= 0 && at < series.length - 1 ? series[at + 1] : null;

  return (
    <>
      <JsonLd data={articleLd(page)} />
      <JsonLd data={breadcrumbLd(page, crumbs)} />

      <article>
        <WoodHero crumbs={crumbs} hero={page.hero} />

        <div className={`container ${styles.grid}`}>
          {rail.length > 2 && <ContentsRail items={rail} label="On this page" />}

          <div className={styles.article}>
            <Prose blocks={intro} />
            {body.map((group) => (
              <section key={group.id} className={styles.section} aria-labelledby={group.id}>
                <h2 id={group.id} className={styles.h2}>
                  {group.heading?.text}
                </h2>
                <Prose blocks={group.blocks} />
              </section>
            ))}

            {sources && (
              <section className={styles.sources} aria-labelledby={sources.id}>
                <h2 id={sources.id}>{sources.heading?.text}</h2>
                {sources.blocks.map((block, i) =>
                  block.type === "list" ? (
                    <ol key={i}>
                      {block.items.map((item, n) => (
                        <li key={n}>
                          <Prose blocks={[{ type: "p", html: item }]} />
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <Prose key={i} blocks={[block]} />
                  ),
                )}
              </section>
            )}
          </div>
        </div>
      </article>

      {cluster && at >= 0 && (
        <section className={styles.series} aria-labelledby="series-title">
          <div className={`container ${styles.seriesInner}`}>
            <div>
              <h2 id="series-title">Keep exploring</h2>
              <p className={styles.seriesNote}>
                This question belongs to <SmartLink href={cluster.hub}>{cluster.title}</SmartLink>
              </p>
              <div className={styles.pager}>
                {prev && (
                  <SmartLink href={prev.path} className={styles.step} rel="prev">
                    <span className={styles.dir}>
                      <ArrowLeft size={16} strokeWidth={1.8} aria-hidden="true" focusable="false" />
                      Previous question
                    </span>
                    <span className={styles.stepTitle}>{prev.title}</span>
                  </SmartLink>
                )}
                {next && (
                  <SmartLink href={next.path} className={styles.step} rel="next">
                    <span className={styles.dir}>
                      Next question
                      <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" focusable="false" />
                    </span>
                    <span className={styles.stepTitle}>{next.title}</span>
                  </SmartLink>
                )}
              </div>
            </div>
            <IndexRows items={series.map((s) => ({ title: s.title, href: s.path, current: s.path === page.path }))} />
          </div>
        </section>
      )}
    </>
  );
}
