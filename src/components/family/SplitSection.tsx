import type { ReactNode } from "react";
import styles from "./SplitSection.module.css";

type Props = { title?: string; id?: string; tone?: "ivory" | "navy" | "sage"; size?: "display" | "document"; children: ReactNode };

export function SplitSection({ title, id, tone = "ivory", size = "display", children }: Props) {
  return (
    <section className={styles.section} data-tone={tone} data-size={size} aria-labelledby={title && id ? id : undefined}>
      <div className={`container ${styles.inner}`}>
        {title && (
          <h2 id={id} className={styles.title}>
            {title}
          </h2>
        )}
        <div className={styles.body}>{children}</div>
      </div>
    </section>
  );
}
