import { meetJesus } from "@/content/site";
import { gospelView } from "@/lib/gospelView";
import { Button } from "./Button";
import { SmartLink } from "./SmartLink";
import styles from "./MeetJesus.module.css";

export function MeetJesus() {
  const [lineOne, lineTwo] = meetJesus.headline;
  const view = gospelView();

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

      {view && (
        <div className="container">
          <div className={`${styles.story} reveal`}>
            <header className={styles.storyHead}>
              <h3 id="gospel-steps-title" className={styles.storyTitle}>
                {view.title}
              </h3>
              {view.intro && <p className={styles.storyIntro}>{view.intro}</p>}
            </header>

            <ol className={styles.acts} role="list" aria-labelledby="gospel-steps-title">
              {view.acts.map((act, i) => (
                <li key={i} className={styles.act} data-center={i === 1 ? "" : undefined}>
                  <p className={styles.actLabel}>
                    {act.eyebrow && <span className={styles.actEyebrow}>{act.eyebrow.toLowerCase()}</span>}
                    <span className={styles.actTitle}>{act.title}</span>
                  </p>
                  <ol className={styles.beats} role="list">
                    {act.steps.map((step) => (
                      <li key={step.number} className={styles.beat}>
                        <span className={styles.beatNum}>
                          <span className="visually-hidden">Step </span>
                          {step.number}
                        </span>
                        <span className={styles.beatText}>
                          <SmartLink href={step.href} className={styles.beatLink}>
                            {step.title}
                          </SmartLink>
                          <span className={styles.beatLine}>{step.line}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
