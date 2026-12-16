import { CircleDashed } from "lucide-react";
import Image from "next/image";
import { lumen, testimonies } from "@/content/site";
import { Button } from "./Button";
import { SmartLink } from "./SmartLink";
import styles from "./LumenAndTestimonies.module.css";

function Status({ children, tone }: { children: string; tone: "inverse" | "default" }) {
  return (
    <span className={`${styles.status} ${tone === "inverse" ? styles.statusInverse : ""}`}>
      <CircleDashed size={14} strokeWidth={2} aria-hidden="true" focusable="false" />
      {children}
    </span>
  );
}

export function LumenAndTestimonies() {
  return (
    <section className={styles.section} aria-label="Lumen and testimonies">
      <div className={`container ${styles.grid}`}>
        <article className={`${styles.lumen} reveal`} aria-labelledby="lumen-title">
          <div className={styles.meta}>
            <p className="eyebrow">{lumen.eyebrow}</p>
            <Status tone="inverse">{lumen.status}</Status>
          </div>
          <h2 id="lumen-title" className={styles.title}>
            {lumen.headline}
          </h2>
          {lumen.body.map((p) => (
            <p key={p} className={styles.body}>
              {p}
            </p>
          ))}
          <ul className={styles.inlineLinks} aria-label="Explore while Lumen is in development">
            {lumen.links.map((link) => (
              <li key={link.href}>
                <SmartLink href={link.href}>{link.label}</SmartLink>
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <Button href={lumen.cta.href} variant="light" arrow>
              {lumen.cta.label}
            </Button>
          </div>
        </article>

        <article className={`${styles.testimonies} reveal`} aria-labelledby="testimonies-title">
          <div className={styles.media}>
            <Image src={testimonies.image.src} alt={testimonies.image.alt} fill sizes="(min-width: 900px) 40vw, 92vw" />
          </div>
          <div className={styles.testimoniesBody}>
            <Status tone="default">{testimonies.eyebrow}</Status>
            <h2 id="testimonies-title" className={styles.title}>
              {testimonies.headline}
            </h2>
            <p className={styles.body}>{testimonies.body}</p>
            <div className={styles.actions}>
              <Button href={testimonies.cta.href} variant="text" arrow>
                {testimonies.cta.label}
              </Button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
