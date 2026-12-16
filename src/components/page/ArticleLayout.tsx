import { ArrowRight, ChevronDown } from "lucide-react";
import type { CrawledPage } from "@/lib/pages";
import { SmartLink } from "../SmartLink";
import { Blocks } from "./Blocks";
import styles from "./ArticleLayout.module.css";

type Related = { path: string; title: string };

function TocList({ toc }: { toc: CrawledPage["toc"] }) {
  return (
    <ol>
      {toc.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`}>{item.text}</a>
        </li>
      ))}
    </ol>
  );
}

export function ArticleLayout({ page, related }: { page: CrawledPage; related: Related[] }) {
  const toc = page.toc;

  return (
    <div className={styles.wrap}>
      <div className={`container ${styles.grid}`} data-has-toc={toc.length > 2 ? "" : undefined}>
        {toc.length > 2 && (
          <aside className={styles.aside}>
            <details className={`${styles.toc} ${styles.tocMobile}`}>
              <summary className={styles.tocTitle}>
                On this page
                <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" focusable="false" className={styles.chevron} />
              </summary>
              <TocList toc={toc} />
            </details>
            <nav aria-labelledby="toc-title" className={`${styles.toc} ${styles.tocDesktop}`}>
              <p id="toc-title" className={styles.tocTitle}>
                On this page
              </p>
              <TocList toc={toc} />
            </nav>
          </aside>
        )}

        <article className={styles.article}>
          {page.sections.map((section, i) => (
            <div key={i} className={styles.section}>
              <Blocks blocks={section.blocks} />
            </div>
          ))}
        </article>
      </div>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-title">
          <div className="container">
            <h2 id="related-title" className={styles.relatedTitle}>
              Keep exploring
            </h2>
            <ul className={styles.relatedList}>
              {related.map((r) => (
                <li key={r.path} className={`${styles.relatedCard} reveal`}>
                  <SmartLink href={r.path} className={styles.relatedLink}>
                    {r.title}
                  </SmartLink>
                  <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" focusable="false" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
