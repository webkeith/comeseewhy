import type { ReactNode } from "react";
import styles from "./SectionHeader.module.css";

type Props = {
  id: string;
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
  tone?: "default" | "inverse";
  align?: "split" | "stack";
};

export function SectionHeader({ id, eyebrow, title, intro, action, tone = "default", align = "split" }: Props) {
  return (
    <div className={`${styles.header} ${styles[align]} ${tone === "inverse" ? styles.inverse : ""}`}>
      <div className={styles.text}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
        {intro && <div className={styles.intro}>{intro}</div>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
