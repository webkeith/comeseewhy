import Image from "next/image";
import type { CrawledPage, LinkItem } from "@/lib/pages";
import { familyLabel } from "@/lib/pages";
import { sanitizeInline } from "@/lib/sanitize";
import { Button } from "../Button";
import { SmartLink } from "../SmartLink";
import { WoodHero } from "./WoodHero";
import styles from "./PageHero.module.css";

const woodPaths = /^\/(learn|hope|gospel)(\/|$)/;

function crumbsFor(page: CrawledPage): LinkItem[] {
  const parent = familyLabel[page.family];
  const items: LinkItem[] = [{ label: "Home", href: "/" }];
  if (parent) items.push(parent);
  items.push({ label: page.hero.breadcrumb?.at(-1)?.label || page.hero.title, href: "" });
  return items;
}

export function PageHero({ page }: { page: CrawledPage }) {
  const { hero } = page;
  const crumbs = crumbsFor(page);
  if (woodPaths.test(page.path)) return <WoodHero crumbs={crumbs} hero={hero} />;

  return (
    <header className={styles.hero} data-family={page.family} data-has-image={hero.image ? "" : undefined}>
      <div className={`container ${styles.inner}`} data-has-image={hero.image ? "" : undefined}>
        <div className={styles.copy}>
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <ol>
              {crumbs.map((c, i) => (
                <li key={i}>
                  {c.href ? (
                    <SmartLink href={c.href}>{c.label}</SmartLink>
                  ) : (
                    <span aria-current="page">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className={styles.title}>{hero.title}</h1>
          {hero.lead.map((p, i) => (
            <p
              key={i}
              className={`${styles.lead} ${p.tone === "note" ? styles.note : ""}`}
              dangerouslySetInnerHTML={{ __html: sanitizeInline(p.html) }}
            />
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
        </div>
      </div>
      {hero.image && (
        <figure className={styles.media}>
          <Image unoptimized={hero.image.src.endsWith(".svg")} src={hero.image.src} alt={hero.image.alt} fill priority sizes="(min-width: 900px) 52vw, 100vw" />
        </figure>
      )}
    </header>
  );
}
