import type { ReactNode } from "react";
import type { Hero, LinkItem } from "@/lib/pages";
import { Button } from "../Button";
import { SmartLink } from "../SmartLink";
import { Html } from "./Html";
import styles from "./PageIntro.module.css";

type Props = {
  crumbs: LinkItem[];
  hero: Hero;
  title?: string;
  width?: "wide" | "reading";
  children?: ReactNode;
};

export function PageIntro({ crumbs, hero, title, width = "wide", children }: Props) {
  return (
    <header className={styles.intro} data-width={width}>
      <div className={`container ${styles.inner}`}>
        <nav aria-label="Breadcrumb" className={styles.crumbs}>
          <ol>
            {crumbs.map((c, i) => (
              <li key={i}>{c.href ? <SmartLink href={c.href}>{c.label}</SmartLink> : <span aria-current="page">{c.label}</span>}</li>
            ))}
          </ol>
        </nav>
        <h1 className={styles.title}>{title ?? hero.title}</h1>
        {hero.lead.map((p, i) => (
          <Html key={i} as="p" html={p.html} className={p.tone === "note" ? styles.note : p.tone === "strong" ? styles.statement : styles.lead} />
        ))}
        {hero.buttons.length > 0 && (
          <div className={styles.actions}>
            {hero.buttons.map((b, i) => (
              <Button key={b.href + i} href={b.href} variant={i === 0 ? "primary" : "secondary"} arrow={i === 0}>
                {b.label.replace(/\s*→$/, "")}
              </Button>
            ))}
          </div>
        )}
        {children}
      </div>
    </header>
  );
}
