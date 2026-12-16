import type { ReactNode } from "react";
import { Html } from "./Html";
import styles from "./ScriptureSpread.module.css";

type Props = {
  verse: string;
  cite?: string;
  heading?: ReactNode;
  children?: ReactNode;
};

export function splitVerse(html: string): { verse: string; cite: string } {
  const m = html.match(/^([\s\S]*?)(?:<br\s*\/?>\s*)+[—–-]\s*([\s\S]+)$/);
  return m ? { verse: m[1].trim(), cite: m[2].trim() } : { verse: html, cite: "" };
}

export function ScriptureSpread({ verse, cite, heading, children }: Props) {
  return (
    <div className={styles.spread} data-single={children ? undefined : ""}>
      {heading}
      <div className={styles.pages}>
        <figure className={styles.verse}>
          <blockquote>
            <Html as="p" html={verse} />
          </blockquote>
          {cite && (
            <figcaption>
              <Html html={cite} />
            </figcaption>
          )}
        </figure>
        {children && <div className={styles.notes}>{children}</div>}
      </div>
    </div>
  );
}
