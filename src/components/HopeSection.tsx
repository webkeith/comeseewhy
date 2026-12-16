import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { hope } from "@/content/site";
import { Button } from "./Button";
import { TopicLinks } from "./TopicLinks";
import styles from "./HopeSection.module.css";

export function HopeSection() {
  return (
    <section id="find-hope" className={styles.section} aria-labelledby="hope-title">
      <div className={`container ${styles.grid}`}>
        <figure className={`${styles.media} reveal`}>
          <Image src={hope.image.src} alt={hope.image.alt} fill sizes="(min-width: 900px) 45vw, 92vw" />
        </figure>

        <div className={styles.copy}>
          <p className="eyebrow">{hope.eyebrow}</p>
          <h2 id="hope-title" className={styles.title}>
            {hope.headline}
          </h2>
          {hope.body.map((p) => (
            <p key={p} className={styles.body}>
              {p}
            </p>
          ))}

          <div className={styles.topics}>
            <h3 id="hope-topics-title" className={styles.topicsLabel}>
              Find hope for
            </h3>
            <TopicLinks items={hope.topics} labelledBy="hope-topics-title" />
            <details className={styles.more}>
              <summary className={styles.summary}>
                <span>{hope.moreTopicsLabel}</span>
                <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" focusable="false" className={styles.chevron} />
              </summary>
              <div className={styles.moreBody}>
                <TopicLinks items={hope.moreTopics} label="More hope topics" />
              </div>
            </details>
          </div>

          <div className={styles.actions}>
            <Button href={hope.cta.href} arrow>
              {hope.cta.label}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
