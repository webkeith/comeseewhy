import { ArrowRight } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import type { Block } from "@/lib/pages";
import { plain, splitPairs } from "@/lib/structure";
import { Button } from "../Button";
import { SmartLink } from "../SmartLink";
import { Html } from "./Html";
import styles from "./Prose.module.css";

const leadTerm = /^\s*<strong>(.+?)<\/strong>\s*([\s\S]+)$/;

type Props = { blocks: Block[]; tone?: "ivory" | "navy"; headingOffset?: number };

export function Prose({ blocks, tone = "ivory", headingOffset = 0 }: Props) {
  const out: ReactNode[] = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];

    if (block.type === "p" && block.tone === "strong") {
      const { before, pairs, after } = splitPairs(blocks.slice(i));
      if (!before.length && pairs.length >= 2) {
        out.push(
          <dl key={i} className={styles.terms}>
            {pairs.map((pair, k) => (
              <div key={k}>
                <dt>{pair.term}</dt>
                {pair.body.map((b, n) => (b.type === "p" ? <Html key={n} as="dd" html={b.html} /> : null))}
              </div>
            ))}
          </dl>,
        );
        i = blocks.length - after.length;
        continue;
      }
    }

    if (block.type === "p" && !block.tone && leadTerm.test(block.html)) {
      let end = i;
      while (end < blocks.length) {
        const b = blocks[end];
        if (b.type !== "p" || b.tone || !leadTerm.test(b.html)) break;
        end += 1;
      }
      if (end - i >= 2) {
        out.push(
          <dl key={i} className={styles.points}>
            {blocks.slice(i, end).map((b, k) => {
              const m = b.type === "p" ? b.html.match(leadTerm) : null;
              return m ? (
                <div key={k}>
                  <dt>{plain(m[1]).replace(/[.:]$/, "")}</dt>
                  <Html as="dd" html={m[2]} />
                </div>
              ) : null;
            })}
          </dl>,
        );
        i = end;
        continue;
      }
    }

    out.push(<Item key={i} block={block} headingOffset={headingOffset} navy={tone === "navy"} />);
    i += 1;
  }

  return (
    <div className={styles.prose} data-tone={tone}>
      {out}
    </div>
  );
}

function Item({ block, headingOffset, navy }: { block: Block; headingOffset: number; navy: boolean }) {
  switch (block.type) {
    case "heading": {
      const level = Math.min(Math.max(block.level + headingOffset, 2), 4);
      const Tag = `h${level}` as "h2" | "h3" | "h4";
      return (
        <Tag id={block.id} className={styles[`h${level}`]}>
          {block.text}
        </Tag>
      );
    }
    case "p":
      return <Html as="p" html={block.html} className={block.tone ? styles[block.tone] : undefined} />;
    case "quote":
      return (
        <figure className={styles.verse}>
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
      const steps = block.ordered && block.items.every((item) => leadTerm.test(item));
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className={steps ? styles.steps : block.ordered ? styles.ol : styles.ul}>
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
          <table>
            {head && (
              <thead>
                <tr>
                  {head.map((cell, i) => (
                    <Html key={i} as="th" html={cell} />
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
      if (block.variant === "icon") return null;
      return (
        <figure className={styles.figure}>
          <Image src={block.src} alt={block.alt} width={1200} height={800} sizes="(min-width: 900px) 720px, 92vw" unoptimized={block.src.endsWith(".svg")} />
        </figure>
      );
    case "buttons":
      return (
        <div className={styles.buttons}>
          {block.items.map((item, i) => (
            <Button key={i} href={item.href} variant={navy ? (i === 0 ? "light" : "ghost-light") : i === 0 ? "primary" : "secondary"} arrow={i === 0}>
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
              <SmartLink href={item.href}>
                {item.label}
                <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" focusable="false" />
              </SmartLink>
            </li>
          ))}
        </ul>
      );
    case "hr":
      return <hr className={styles.hr} />;
    default:
      return null;
  }
}
