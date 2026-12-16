import { ArrowRight } from "lucide-react";
import Image from "next/image";
import type { ImageRef } from "@/lib/pages";
import { SmartLink } from "../SmartLink";
import styles from "./IndexRows.module.css";

export type IndexRow = { title: string; href?: string; body?: string; image?: ImageRef | null; current?: boolean };

type Props = { items: IndexRow[]; columns?: 1 | 2 | 3; tone?: "ivory" | "navy"; thumbs?: boolean; level?: 3 | 4 };

export function IndexRows({ items, columns = 1, tone = "ivory", thumbs = false, level }: Props) {
  const Title = level ? (`h${level}` as "h3" | "h4") : "span";
  return (
    <ul className={styles.rows} data-columns={columns} data-tone={tone}>
      {items.map((item, i) => {
        const inner = (
          <>
            {thumbs && (
              <span className={styles.thumb}>{item.image && <Image src={item.image.src} alt="" fill sizes="96px" />}</span>
            )}
            <span className={styles.text}>
              <Title className={styles.title}>{item.title}</Title>
              {item.body && <span className={styles.body}>{item.body}</span>}
            </span>
            {item.href && <ArrowRight className={styles.arrow} size={18} strokeWidth={1.7} aria-hidden="true" focusable="false" />}
          </>
        );
        return (
          <li key={i} className={styles.row}>
            {item.href ? (
              <SmartLink href={item.href} className={styles.link} aria-current={item.current ? "page" : undefined}>
                {inner}
              </SmartLink>
            ) : (
              <div className={styles.link}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
