import { ArrowRight } from "lucide-react";
import type { QuickPath } from "@/content/site";
import { Icon } from "./Icon";
import { SmartLink } from "./SmartLink";
import styles from "./QuickPaths.module.css";

export function QuickPaths({ label, items }: { label: string; items: QuickPath[] }) {
  return (
    <nav aria-labelledby="quick-paths-title" className={styles.wrap}>
      <h2 id="quick-paths-title" className={styles.label}>
        {label}
      </h2>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.href} className={styles.item} data-tone={item.tone}>
            <SmartLink href={item.href} className={styles.link}>
              <span className={styles.icon}>
                <Icon name={item.icon} size={22} />
              </span>
              <span className={styles.cue}>{item.cue}</span>
              <span className={styles.action}>
                {item.label}
                <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" focusable="false" />
              </span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
