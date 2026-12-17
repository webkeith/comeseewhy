import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { truth } from "@/content/site";
import { Button } from "./Button";
import { SectionHeader } from "./SectionHeader";
import { SmartLink } from "./SmartLink";
import styles from "./TruthSection.module.css";

export function TruthSection() {
  const [featured, ...rest] = truth.cards;
  return (
    <section id="explore-truth" className={styles.section} aria-labelledby="truth-title">
      <div className="container">
        <SectionHeader
          id="truth-title"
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

        <div className={styles.layout}>
          <article className={`${styles.feature} reveal`}>
            <Image src={featured.image.src} alt={featured.image.alt} fill sizes="(min-width: 960px) 46vw, 100vw" className={styles.featureImage} />
            <div className={styles.featureText}>
              <h3 className={styles.featureTitle}>
                <SmartLink href={featured.href} className={styles.featureLink}>
                  {featured.title}
                </SmartLink>
              </h3>
              <p className={styles.featureBody}>{featured.body}</p>
              <span className={styles.featureCta} aria-hidden="true">
                {truth.featureCta}
                <ArrowRight size={18} strokeWidth={1.8} focusable="false" />
              </span>
            </div>
          </article>

          <ul className={styles.list}>
            {rest.map((card) => (
              <li key={card.href} className={`${styles.row} reveal`}>
                <div className={styles.thumb}>
                  <Image src={card.image.src} alt={card.image.alt} fill sizes="(min-width: 600px) 168px, 96px" />
                </div>
                <div className={styles.rowText}>
                  <h3 className={styles.title}>
                    <SmartLink href={card.href} className={styles.link}>
                      {card.title}
                    </SmartLink>
                  </h3>
                  <p className={styles.body}>{card.body}</p>
                </div>
                <ArrowRight className={styles.arrow} size={22} strokeWidth={1.6} aria-hidden="true" focusable="false" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
