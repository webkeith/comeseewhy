import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./GildedFrame.module.css";

export function GildedFrame({ children }: { children: ReactNode }) {
  return (
    <figure className={styles.frame}>
      <div className={styles.window}>{children}</div>
      <Image className={styles.moulding} src="/images/hero/frame.webp" alt="" width={956} height={778} sizes="(min-width: 900px) 42vw, 92vw" />
    </figure>
  );
}
