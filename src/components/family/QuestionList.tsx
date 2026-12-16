import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./QuestionList.module.css";

export type QA = { id?: string; q: string; a: ReactNode };

export function QuestionList({ items, level = 3 }: { items: QA[]; level?: 3 | 4 }) {
  const Tag = `h${level}` as "h3" | "h4";
  return (
    <div className={styles.list}>
      {items.map((item, i) => (
        <details key={i} id={item.id} className={styles.item}>
          <summary>
            <Tag>{item.q}</Tag>
            <Plus size={20} strokeWidth={1.7} aria-hidden="true" focusable="false" />
          </summary>
          <div className={styles.answer}>{item.a}</div>
        </details>
      ))}
    </div>
  );
}
