import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { Fragment } from "react";
import type { Block, Card } from "@/lib/pages";
import { sanitizeInline } from "@/lib/sanitize";
import { Button } from "../Button";
import { SmartLink } from "../SmartLink";
import { CardIcon } from "./CardIcon";
import styles from "./Blocks.module.css";

function Html({ html, as: Tag = "span", className }: { html: string; as?: "span" | "p" | "div" | "li" | "td" | "th"; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: sanitizeInline(html) }} />;
}

const imageSizes = "(min-width: 1080px) 720px, 92vw";

export function Blocks({ blocks, headingOffset = 0 }: { blocks: Block[]; headingOffset?: number }) {
  return (
    <>
      {blocks.map((block, i) => (
        <Fragment key={i}>{renderBlock(block, headingOffset)}</Fragment>
      ))}
    </>
  );
}

function renderBlock(block: Block, headingOffset: number) {
  switch (block.type) {
    case "heading": {
      const level = Math.min(Math.max(block.level + headingOffset, 2), 6);
      const Tag = `h${level}` as "h2" | "h3" | "h4" | "h5" | "h6";
      return (
        <Tag id={block.id} className={`${styles.heading} ${styles[`h${level}`]}`}>
          {block.number && (
            <span className={styles.stepNumber} aria-hidden="true">
              {block.number}
            </span>
          )}
          <span>{block.text}</span>
        </Tag>
      );
    }
    case "p":
      return <Html as="p" html={block.html} className={`${styles.p} ${block.tone ? styles[block.tone] : ""}`} />;
    case "eyebrow":
      return null;
    case "quote":
      return (
        <figure className={styles.quote}>
          <blockquote>
            <Html as="p" html={block.html} />
          </blockquote>
          {block.cite && (
            <figcaption>
              <Html html={block.cite} />
            </figcaption>
          )}
        </figure>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className={`${styles.list} ${block.ordered ? styles.ordered : ""}`}>
          {block.items.map((item, i) => (
            <Html key={i} as="li" html={item} />
          ))}
        </Tag>
      );
    }
    case "table": {
      const [head, ...rows] = block.rows;
      return (
        <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Table">
          <table className={styles.table}>
            {head && (
              <thead>
                <tr>
                  {head.map((cell, i) => (
                    <th key={i} scope="col" dangerouslySetInnerHTML={{ __html: sanitizeInline(cell) }} />
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <Html key={c} as="td" html={cell} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "image":
      if (block.variant === "icon")
        return (
          <span className={styles.inlineIcon}>
            <Image unoptimized={block.src.endsWith(".svg")} src={block.src} alt={block.alt} width={64} height={64} sizes="64px" />
          </span>
        );
      return (
        <figure className={styles.figure}>
          <Image unoptimized={block.src.endsWith(".svg")} src={block.src} alt={block.alt} width={1200} height={800} sizes={imageSizes} className={styles.image} />
        </figure>
      );
    case "cards":
      return <Cards items={block.items} />;
    case "buttons":
      return (
        <div className={styles.buttons}>
          {block.items.map((item, i) => (
            <Button key={i} href={item.href} variant={i === 0 ? "primary" : "secondary"} arrow={i === 0}>
              {item.label.replace(/\s*→$/, "")}
            </Button>
          ))}
        </div>
      );
    case "links":
      return (
        <ul className={styles.links}>
          {block.items.map((item, i) => (
            <li key={i}>
              <SmartLink href={item.href} className={styles.chip}>
                {item.label}
              </SmartLink>
            </li>
          ))}
        </ul>
      );
    case "faq":
      return (
        <details className={styles.faq}>
          <summary>{block.q}</summary>
          <div className={styles.faqBody}>
            <Blocks blocks={block.blocks} headingOffset={1} />
          </div>
        </details>
      );
    case "anchor":
      return <span id={block.id} className={styles.anchor} />;
    case "hr":
      return <hr className={styles.hr} />;
    case "breadcrumb":
      return null;
  }
}

function Cards({ items }: { items: Card[] }) {
  const variant = items.every((c) => c.icon) ? "icon" : items.some((c) => c.image) ? "media" : "text";
  const dense = variant === "icon" && items.length >= 12;

  return (
    <ul className={`${styles.cards} ${styles[`cards-${variant}`]} ${dense ? styles.dense : ""}`} data-count={items.length}>
      {items.map((card, i) => (
        <li key={i} className={`${styles.card} reveal`} data-linked={card.href ? "" : undefined}>
          {variant === "media" && card.image && (
            <div className={styles.cardMedia}>
              <Image unoptimized={card.image.src.endsWith(".svg")} src={card.image.src} alt={card.image.alt} fill sizes="(min-width: 1080px) 360px, (min-width: 640px) 45vw, 92vw" />
            </div>
          )}
          {variant === "media" && !card.image && <div className={`${styles.cardMedia} ${styles.cardMediaEmpty}`} aria-hidden="true" />}
          <div className={styles.cardBody}>
            {card.icon && (
              <span className={styles.cardIcon}>
                <CardIcon name={card.icon} size={dense ? 20 : 22} />
              </span>
            )}
            <h3 className={styles.cardTitle}>
              {card.href ? (
                <SmartLink href={card.href} className={styles.cardLink}>
                  {card.title}
                </SmartLink>
              ) : (
                card.title
              )}
            </h3>
            {card.body && <p className={styles.cardText}>{card.body}</p>}
            {card.href && !dense && (
              <span className={styles.cardCta} aria-hidden="true">
                {card.cta || (variant === "text" ? "Read the answer" : "Explore")}
                <ArrowRight size={16} strokeWidth={1.8} />
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
