import type { CrawledPage } from "@/lib/pages";
import { Blocks } from "./Blocks";
import styles from "./PageBands.module.css";

const tones = ["white", "ivory", "sage", "mist", "oat", "butter"] as const;

export function PageBands({ page }: { page: CrawledPage }) {
  return (
    <>
      {page.sections.map((section, i) => {
        const tone = /dark|navy/.test(section.cls) ? "navy" : tones[i % tones.length];
        return (
          <section key={i} id={section.id} className={styles.band} data-tone={tone}>
            <div className={`container ${styles.inner}`}>
              <Blocks blocks={section.blocks} />
            </div>
          </section>
        );
      })}
    </>
  );
}
