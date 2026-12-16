import type { ReactNode } from "react";
import type { LinkItem } from "@/lib/pages";
import { Button } from "../Button";
import styles from "./NextStep.module.css";

type Props = { title: string; buttons?: LinkItem[]; children?: ReactNode; id?: string };

export function NextStep({ title, buttons = [], children, id = "next-step" }: Props) {
  return (
    <section className={styles.band} aria-labelledby={id}>
      <div className={`container ${styles.inner}`}>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
        <div className={styles.body}>
          {children}
          {buttons.length > 0 && (
            <div className={styles.actions}>
              {buttons.map((b, i) => (
                <Button key={i} href={b.href} variant={i === 0 ? "primary" : "secondary"} arrow={i === 0}>
                  {b.label.replace(/\s*→$/, "")}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
