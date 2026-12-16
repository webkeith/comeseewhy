import { ArrowRight } from "lucide-react";
import { meetJesus } from "@/content/site";
import { Button } from "./Button";
import { SmartLink } from "./SmartLink";
import styles from "./MeetJesus.module.css";

export function MeetJesus() {
  const [lineOne, lineTwo] = meetJesus.headline;

  return (
    <section id="meet-jesus" className={styles.section} aria-labelledby="jesus-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.lead}>
          <p className="eyebrow">{meetJesus.eyebrow}</p>
          <h2 id="jesus-title" className={styles.title}>
            {lineOne} <em>{lineTwo}</em>
          </h2>
          <div className={styles.actions}>
            {meetJesus.actions.map((action, i) => (
              <Button key={action.href} href={action.href} variant={i === 0 ? "light" : "ghost-light"} arrow={i === 0}>
                {action.label}
              </Button>
            ))}
          </div>
        </div>

        <div className={styles.body}>
          {meetJesus.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>

      <div className="container">
        <div className={`${styles.steps} reveal`}>
          <h3 id="gospel-steps-title" className={styles.stepsTitle}>
            {meetJesus.gospelLabel}
          </h3>
          <ol className={styles.stepList} aria-labelledby="gospel-steps-title">
            {meetJesus.gospelSteps.map((step, i) => (
              <li key={step}>
                <span className={styles.stepNum} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <SmartLink href="/gospel" className={styles.stepsLink}>
            Read the full Gospel overview
            <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" focusable="false" />
          </SmartLink>
        </div>
      </div>
    </section>
  );
}
