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
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = Math.max(140, window.innerHeight * 0.3);
      let current = targets[0].id;
      for (const target of targets) {
        if (target.getBoundingClientRect().top <= line) current = target.id;
        else break;
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const last = targets[targets.length - 1];
      if (atEnd && last.getBoundingClientRect().top < window.innerHeight) current = last.id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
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
