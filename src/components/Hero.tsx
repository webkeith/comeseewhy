import { hero, quickPaths } from "@/content/site";
import { Button } from "./Button";
import { QuickPaths } from "./QuickPaths";
import { HeroFallbackArt } from "./hero-scene/HeroFallbackArt";
import { HeroScene } from "./hero-scene/HeroScene";
import styles from "./Hero.module.css";

export function Hero() {
  const [first, second, third] = hero.headline;

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.art}>
        <HeroFallbackArt className={styles.fallback} />
        <HeroScene />
        <div className={styles.veil} aria-hidden="true" />
      </div>

      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 id="hero-title" className={styles.title}>
            <span>{first}</span> <span>{second}</span> <em>{third}</em>
          </h1>
          <p className={styles.lede}>{hero.lede}</p>

          <ul className={styles.questions} aria-label="Questions you can bring">
            {hero.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>

          <p className={styles.body}>{hero.body}</p>

          <div className={styles.actions}>
            <Button href={hero.primary.href} arrow>
              {hero.primary.label}
            </Button>
            <Button href={hero.secondary.href} variant="secondary">
              {hero.secondary.label}
            </Button>
          </div>

          <p className={styles.note}>{hero.note}</p>
        </div>
      </div>

      <div className={styles.pathsWrap}>
        <QuickPaths label={hero.quickPathsLabel} items={quickPaths} />
      </div>
    </section>
  );
}
