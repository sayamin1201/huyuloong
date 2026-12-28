import styles from "@/app/page.module.css";
import { siteConfig } from "@/data/site";

type HeadingLevel = "h1" | "h2";

export default function AboutSection({
  headingLevel = "h2",
}: {
  headingLevel?: HeadingLevel;
}) {
  const { about } = siteConfig;
  const Heading = headingLevel;

  return (
    <section
      className={`${styles.section} ${styles.aboutSection}`}
      id="about"
      aria-labelledby="about-title"
      data-reveal
    >
      <p className={styles.eyebrow}>
        <span className={styles.eyebrowLine} aria-hidden="true" />
        {about.eyebrow}
      </p>
      <div className={styles.aboutGrid}>
        <div className={styles.aboutHeading}>
          <Heading className={styles.aboutTitle} id="about-title">
            {about.titleLines.map((line) => (
              <span className={styles.titleLine} key={line}>
                {line}
              </span>
            ))}
          </Heading>
        </div>

        <div className={styles.aboutCopy}>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ul className={styles.tagList} aria-label="关注的话题">
            {about.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          <dl className={styles.factsGrid}>
            {about.facts.map((fact) => (
              <div className={styles.factItem} key={fact.label}>
                <dt className={styles.factLabel}>{fact.label}</dt>
                <dd className={styles.factValue}>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
