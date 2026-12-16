import { LifeBuoy } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./SupportNote.module.css";

export function SupportNote({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <aside id={id} className={styles.note}>
      <LifeBuoy className={styles.icon} size={22} strokeWidth={1.7} aria-hidden="true" focusable="false" />
      <div className={styles.body}>{children}</div>
    </aside>
  );
}
