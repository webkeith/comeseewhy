import type { ReactNode } from "react";
import { getPage, type Block, type Card } from "@/lib/pages";
import { IndexRows, type IndexRow } from "./IndexRows";
import { Prose } from "./Prose";
import { ScriptureSpread } from "./ScriptureSpread";
import { Html } from "./Html";
import styles from "./SectionBody.module.css";

type Props = {
  blocks: Block[];
  tone?: "ivory" | "navy";
  columns?: 1 | 2 | 3;
  thumbs?: boolean;
  hrefFor?: (card: Card, index: number) => string;
  sort?: boolean;
};

export function SectionBody({ blocks, tone = "ivory", columns = 1, thumbs = false, hrefFor, sort = false }: Props) {
  const out: ReactNode[] = [];
  let run: Block[] = [];
  const flush = () => {
    if (run.length) out.push(<Prose key={`p${out.length}`} blocks={run} tone={tone} />);
    run = [];
  };

  blocks.forEach((block, i) => {
    if (block.type === "cards") {
      flush();
      const rows: IndexRow[] = block.items.map((card, n) => {
        const href = card.href || hrefFor?.(card, n) || "";
        const image = card.image ?? (thumbs && href ? getPage(href)?.hero.image : null) ?? null;
        return { title: card.title, body: card.body || undefined, href: href || undefined, image };
      });
      if (sort) rows.sort((a, b) => a.title.localeCompare(b.title));
      const withThumbs = thumbs || (rows.every((r) => !r.href) && rows.some((r) => r.image));
      out.push(
        <div key={i} className={styles.rows}>
          <IndexRows items={rows} columns={columns} tone={tone} thumbs={withThumbs} />
        </div>,
      );
      return;
    }
    if (block.type === "quote") {
      flush();
      out.push(
        <div key={i} className={styles.verse}>
          <ScriptureSpread verse={block.html} cite={block.cite} />
        </div>,
      );
      return;
    }
    if (block.type === "image" || block.type === "eyebrow") return;
    run.push(block);
  });
  flush();

  return <div className={styles.body}>{out}</div>;
}

export function Lead({ html }: { html: string }) {
  return <Html as="p" html={html} />;
}
