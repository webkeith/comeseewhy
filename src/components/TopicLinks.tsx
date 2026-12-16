import type { Link } from "@/content/site";
import { SmartLink } from "./SmartLink";
import styles from "./TopicLinks.module.css";

type Props = { items: Link[]; label?: string; labelledBy?: string };

export function TopicLinks({ items, label, labelledBy }: Props) {
  return (
    <ul className={styles.list} aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy}>
      {items.map((item) => (
        <li key={item.href}>
          <SmartLink href={item.href} className={styles.link}>
            {item.label}
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}
