import Image from "next/image";
import { truth } from "@/content/site";
import { Button } from "./Button";
import { SectionHeader } from "./SectionHeader";
import { SmartLink } from "./SmartLink";
import styles from "./TruthSection.module.css";

export function TruthSection() {
  return (
    <section id="explore-truth" className={styles.section} aria-labelledby="truth-title">
      <div className="container">
        <SectionHeader
          id="truth-title"
          eyebrow={truth.eyebrow}
          title={truth.headline}
          intro={truth.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          action={
            <Button href={truth.cta.href} variant="secondary" arrow>
              {truth.cta.label}
            </Button>
          }
        />

        <ul className={styles.grid}>
          {truth.cards.map((card) => (
            <li key={card.href} className={`${styles.card} reveal`}>
              <div className={styles.thumb}>
                <Image src={card.image.src} alt={card.image.alt} fill sizes="112px" />
              </div>
              <div>
                <h3 className={styles.title}>
                  <SmartLink href={card.href} className={styles.link}>
                    {card.title}
                  </SmartLink>
                </h3>
                <p className={styles.body}>{card.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
