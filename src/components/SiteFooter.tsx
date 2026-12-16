import Image from "next/image";
import Link from "next/link";
import { footer, site } from "@/content/site";
import { SmartLink } from "./SmartLink";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.top}`}>
        <div className={styles.brandCol}>
          <Link href="/" className={styles.brand} aria-label="Come See Why home">
            <Image src={site.logo.dark.src} alt="" width={56} height={56} />
            <span className={styles.wordmark}>Come See Why</span>
          </Link>
          <p className={styles.blurb}>{footer.blurb}</p>
        </div>

        {footer.columns.map((col) => (
          <nav key={col.heading} aria-label={`Footer ${col.heading}`} className={styles.col}>
            <h2 className={styles.heading}>{col.heading}</h2>
            <ul>
              {col.links.map((link) => (
                <li key={link.href}>
                  <SmartLink href={link.href} className={styles.link}>
                    {link.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className={`container ${styles.bottom}`}>
        <p>{footer.copyright}</p>
        <ul className={styles.legal}>
          {footer.legal.map((link) => (
            <li key={link.href}>
              <SmartLink href={link.href} className={styles.link}>
                {link.label}
              </SmartLink>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
