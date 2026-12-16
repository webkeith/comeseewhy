import Image from "next/image";
import { articles } from "@/content/site";
import { Button } from "./Button";
import { SectionHeader } from "./SectionHeader";
import { SmartLink } from "./SmartLink";
import styles from "./ArticleCards.module.css";

export function ArticleCards() {
  return (
    <section id="from-the-blog" className={styles.section} aria-labelledby="blog-title">
      <div className="container">
        <SectionHeader
          id="blog-title"
          eyebrow="Read"
          title={articles.headline}
          action={
            <Button href={articles.all.href} variant="text" arrow>
              {articles.all.label}
            </Button>
          }
        />
        <ul className={styles.grid}>
          {articles.items.map((article) => (
            <li key={article.href} className={`${styles.card} reveal`}>
              <div className={styles.media}>
                <Image src={article.image.src} alt={article.image.alt} fill sizes="(min-width: 1080px) 380px, (min-width: 720px) 45vw, 92vw" />
              </div>
              <h3 className={styles.title}>
                <SmartLink href={article.href} className={styles.link}>
                  {article.title}
                </SmartLink>
              </h3>
              <p className={styles.excerpt}>{article.excerpt}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
