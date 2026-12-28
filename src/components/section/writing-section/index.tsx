import styles from "@/app/page.module.css";
import { siteConfig } from "@/data/site";

type HeadingLevel = "h1" | "h2";

export default function WritingSection({
  headingLevel = "h2",
}: {
  headingLevel?: HeadingLevel;
}) {
  const { writing } = siteConfig;
  const Heading = headingLevel;

  return (
    <section
      className={`${styles.section} ${styles.writingSection}`}
      id="writing"
      aria-labelledby="writing-title"
      data-reveal
    >
      <header className={styles.writingHead}>
        <div>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            {writing.eyebrow}
          </p>
          <Heading className={styles.writingTitle} id="writing-title">
            {writing.titleLines.map((line) => (
              <span className={styles.titleLine} key={line}>
                {line}
              </span>
            ))}
          </Heading>
        </div>
        <p className={styles.writingIntro}>{writing.intro}</p>
      </header>

      <div className={styles.writingEmpty}>
        <span className={styles.emptyIndex} aria-hidden="true">
          /00
        </span>
        <div className={styles.emptyMain}>
          <span className={styles.emptyBadge}>{writing.empty.tag}</span>
          <h3 className={styles.emptyTitle}>{writing.empty.title}</h3>
          <p className={styles.emptyText}>{writing.empty.description}</p>
          <code className={styles.emptyCode}>{writing.empty.code}</code>
        </div>
        <span className={styles.emptyGlyph} aria-hidden="true">
          {writing.empty.glyph}
        </span>
      </div>
    </section>
  );
}
