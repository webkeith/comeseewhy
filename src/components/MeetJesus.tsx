import { meetJesus } from "@/content/site";
import { Button } from "./Button";
import styles from "./MeetJesus.module.css";

export function MeetJesus() {
  const [lineOne, lineTwo] = meetJesus.headline;

  return (
    <section id="gospel" className={styles.section} aria-labelledby="jesus-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.lead}>
          <h2 id="jesus-title" className={styles.title}>
            {lineOne} <em>{lineTwo}</em>
          </h2>
          <div className={styles.actions}>
            {meetJesus.actions.map((action, i) => (
              <Button key={action.href} href={action.href} variant={i === 0 ? "primary" : "secondary"} arrow={i === 0}>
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
                  {i + 1}
                </span>
                <span className={styles.stepLabel}>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
