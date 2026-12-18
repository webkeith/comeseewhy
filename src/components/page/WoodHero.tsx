import { ArrowRight } from "lucide-react";
import Image, { getImageProps } from "next/image";
import { subpageHero } from "@/content/site";
import type { Hero, LinkItem } from "@/lib/pages";
import { sanitizeInline } from "@/lib/sanitize";
import { SmartLink } from "../SmartLink";
import { WoodHeroStage } from "../wood-hero/WoodHeroStage";
import { GildedFrame } from "./GildedFrame";
import styles from "./WoodHero.module.css";

type Props = { crumbs: LinkItem[]; hero: Hero; title?: string };

export function WoodHero({ crumbs, hero, title }: Props) {
  const image = hero.image;
  const picture = !image
    ? null
    : image.src.endsWith(".svg")
      ? image.src
      : getImageProps({ src: image.src, alt: "", width: 540, height: 405, quality: 75 }).props.src;

  return (
    <header className={styles.hero} data-has-image={hero.image ? "" : undefined}>
      <div className={styles.wall} aria-hidden="true">
        <span className={styles.sunlight} />
        <span className={styles.dust} />
      </div>
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <ol>
              {crumbs.map((c, i) => (
                <li key={i}>{c.href ? <SmartLink href={c.href}>{c.label}</SmartLink> : <span aria-current="page">{c.label}</span>}</li>
              ))}
            </ol>
          </nav>
          <h1 className={styles.title}>{title ?? hero.title}</h1>
          {hero.lead.map((p, i) => (
            <p key={i} className={p.tone === "note" ? styles.note : styles.lead} dangerouslySetInnerHTML={{ __html: sanitizeInline(p.html) }} />
          ))}
          {hero.buttons.length > 0 && (
            <div className={styles.actions}>
              {hero.buttons.map((b, i) => (
                <SmartLink key={b.href + i} href={b.href} className={i === 0 ? styles.primary : styles.secondary}>
                  {b.label.replace(/\s*→$/, "")}
                  {i === 0 && <ArrowRight size={18} strokeWidth={1.9} aria-hidden="true" focusable="false" />}
                </SmartLink>
              ))}
            </div>
          )}
          <p className={styles.verse}>
            <span aria-hidden="true">✦</span> {subpageHero.verse.text} <span aria-hidden="true">·</span> {subpageHero.verse.reference}
          </p>
        </div>

        <div className={styles.art}>
          <WoodHeroStage
            picture={picture}
            fallback={
              <>
                {hero.image && (
                  <GildedFrame>
                    <Image unoptimized={hero.image.src.endsWith(".svg")} src={hero.image.src} alt={hero.image.alt} fill sizes="(min-width: 900px) 46vw, 92vw" />
                  </GildedFrame>
                )}
                <div className={styles.shelf} aria-hidden="true">
                  <Image className={styles.beam} src="/images/hero/shelf.webp" alt="" width={1240} height={131} sizes="(min-width: 900px) 52vw, 100vw" />
                  <span className={styles.lantern}>
                    <Image src="/images/hero/hurricane-lantern.webp" alt="" width={348} height={720} sizes="(min-width: 900px) 120px, 72px" />
                  </span>
                </div>
              </>
            }
          />
        </div>
      </div>
    </header>
  );
}
