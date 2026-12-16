import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";
import styles from "./Button.module.css";

type Variant = "primary" | "secondary" | "light" | "ghost-light" | "text";

type Props = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
};

export function Button({ href, children, variant = "primary", arrow = false, className }: Props) {
  return (
    <SmartLink href={href} className={[styles.button, styles[variant], className].filter(Boolean).join(" ")}>
      <span>{children}</span>
      {arrow && <ArrowRight className={styles.arrow} size={18} strokeWidth={1.8} aria-hidden="true" focusable="false" />}
    </SmartLink>
  );
}
