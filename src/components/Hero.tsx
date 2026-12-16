import { ArrowRight } from "lucide-react";
import { bookHero, hero } from "@/content/site";
import { BookStage } from "./book-hero/BookStage";
import { Button } from "./Button";
import { SmartLink } from "./SmartLink";
import styles from "./Hero.module.css";

export function Hero() {
  const [first, second, third] = hero.headline;

  return (
    <section className={styles.hero} aria-labelledby="hero-title" data-book-hero>
      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.title}>
            <span>{first}</span> <span>{second}</span> <em>{third}</em>
          </h1>
          <p className={styles.lede}>{hero.lede}</p>
          <div className={styles.actions}>
            <Button href={hero.primary.href} variant="light" arrow>
              {hero.primary.label}
            </Button>
            <Button href={hero.secondary.href} variant="ghost-light">
              {hero.secondary.label}
            </Button>
          </div>
          <div className="visually-hidden">
            <h2>{bookHero.pageLabel}</h2>
            <ul>
              {hero.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
            <p>{hero.body}</p>
            <p>{hero.note}</p>
          </div>
        </div>

        <BookStage />

        <nav aria-label={bookHero.noteLabel} className={styles.note}>
          <ul>
            {bookHero.callouts.map((c, i) => (
              <li key={c.id} id={`callout-${c.id}`} className={styles.entry} data-callout={c.id} data-active={i === 0 ? "" : undefined}>
                <p className={styles.word}>
                  <span className={styles.pip} aria-hidden="true" />
                  {c.word}
                </p>
                <div className={styles.reveal}>
                  <p id={`callout-text-${c.id}`} className={styles.explain}>
                    {c.body}
                  </p>
                </div>
                <SmartLink href={c.cta.href} className={styles.entryLink}>
                  {c.cta.label}
                  <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" focusable="false" />
                </SmartLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
