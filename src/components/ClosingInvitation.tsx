import { closing } from "@/content/site";
import { Button } from "./Button";
import styles from "./ClosingInvitation.module.css";

export function ClosingInvitation() {
  return (
    <section className={styles.section} aria-labelledby="closing-title">
      <div className="container">
        <div className={`${styles.card} reveal`}>
          <p className={styles.eyebrow}>{closing.eyebrow}</p>
          <h2 id="closing-title" className={styles.title}>
            {closing.headline}
          </h2>
          <p className={styles.body}>{closing.body}</p>
          <div className={styles.actions}>
            {closing.actions.map((action, i) => (
              <Button key={action.href} href={action.href} variant={i === 0 ? "light" : "ghost-light"} arrow={i === 0}>
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
