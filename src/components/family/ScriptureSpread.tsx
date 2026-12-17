import { useId, type CSSProperties, type ReactNode } from "react";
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
  const tornId = `torn-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const seed = 3 + (verse.length % 40);
  return (
    <div className={styles.spread} data-single={children ? undefined : ""}>
      {heading}
      <svg className={styles.defs} width="0" height="0" aria-hidden="true" focusable="false">
        <filter id={tornId} x="-4%" y="-8%" width="108%" height="116%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.028 0.036" numOctaves="4" seed={seed} result="rough" />
          <feDisplacementMap in="SourceGraphic" in2="rough" scale="22" xChannelSelector="R" yChannelSelector="G" result="torn" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed + 5} result="grain" />
          <feDisplacementMap in="torn" in2="grain" scale="3.5" xChannelSelector="G" yChannelSelector="R" />
        </filter>
      </svg>
      <div className={styles.pages} style={{ "--torn": `url(#${tornId})` } as CSSProperties}>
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
