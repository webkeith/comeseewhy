import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { paths } from "@/content/site";
import { Icon } from "./Icon";
import { SectionHeader } from "./SectionHeader";
import { SmartLink } from "./SmartLink";
import styles from "./VisitorPaths.module.css";

export function VisitorPaths() {
  return (
    <section id="paths" className={styles.section} aria-labelledby="paths-title">
      <div className="container">
        <SectionHeader id="paths-title" eyebrow={paths.eyebrow} title={paths.headline} intro={<p>{paths.intro}</p>} />
        <ul className={styles.grid}>
          {paths.items.map((item) => (
            <li key={item.title} className={`${styles.card} reveal`}>
              <div className={styles.media}>
                <Image src={item.image.src} alt={item.image.alt} fill sizes="(min-width: 1080px) 380px, (min-width: 640px) 45vw, 34vw" />
              </div>
              <div className={styles.content}>
                <span className={styles.icon}>
                  <Icon name={item.icon} size={22} />
                </span>
                <h3 className={styles.title}>{item.title}</h3>
                <p className={styles.body}>{item.body}</p>
                <SmartLink href={item.cta.href} className={styles.cta}>
                  {item.cta.label}
                  <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" focusable="false" />
                </SmartLink>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
