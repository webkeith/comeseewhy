import { ArrowRight } from "lucide-react";
import { paths } from "@/content/site";
import { Icon } from "./Icon";
import { SectionHeader } from "./SectionHeader";
import { SmartLink } from "./SmartLink";
import styles from "./VisitorPaths.module.css";

export function VisitorPaths() {
  return (
    <section id="paths" className={styles.section} aria-labelledby="paths-title">
      <div className={`container ${styles.layout}`}>
        <SectionHeader id="paths-title" title={paths.headline} intro={<p>{paths.intro}</p>} align="stack" />
        <ul className={styles.list}>
          {paths.items.map((item) => (
            <li key={item.title} className={styles.row}>
              <span className={styles.icon}>
                <Icon name={item.icon} size={22} />
              </span>
              <div className={styles.text}>
                <h3 className={styles.title}>{item.title}</h3>
                <p className={styles.body}>{item.body}</p>
              </div>
              <SmartLink href={item.cta.href} className={styles.cta}>
                {item.cta.label}
                <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" focusable="false" />
              </SmartLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
