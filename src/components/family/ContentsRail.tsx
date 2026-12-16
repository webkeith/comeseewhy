"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./ContentsRail.module.css";

export type RailItem = { id: string; label: string; number?: string };

export function ContentsRail({ items, label }: { items: RailItem[]; label: string }) {
  const [active, setActive] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    const targets = items.map((item) => document.getElementById(item.id)).filter((el): el is HTMLElement => !!el);
    if (!targets.length) return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = items.find((item) => visible.has(item.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-18% 0px -62% 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  const list = (
    <ol className={styles.list}>
      {items.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}>
            {item.number && <span className={styles.number}>{item.number}</span>}
            <span>{item.label}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <aside className={styles.rail}>
      <details className={styles.mobile}>
        <summary>
          {label}
          <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" focusable="false" />
        </summary>
        {list}
      </details>
      <nav aria-label={label} className={styles.desktop}>
        <p className={styles.label}>{label}</p>
        {list}
      </nav>
    </aside>
  );
}
