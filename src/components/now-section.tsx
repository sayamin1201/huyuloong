import type { CSSProperties } from "react";
import styles from "@/app/page.module.css";
import { siteConfig } from "@/data/site";

type HeadingLevel = "h1" | "h2";

const toneClasses: Record<string, string | undefined> = {
  orange: styles.toneOrange,
  teal: styles.toneTeal,
  pink: styles.tonePink,
  lime: styles.toneLime,
  amber: styles.toneAmber,
};

export default function NowSection({
  headingLevel = "h2",
}: {
  headingLevel?: HeadingLevel;
}) {
  const { now } = siteConfig;
  const Heading = headingLevel;

  return (
    <section
      className={`${styles.section} ${styles.nowSection}`}
      id="now"
      aria-labelledby="now-title"
    >
      <header className={styles.sectionHead} data-reveal>
        <p className={styles.eyebrow}>
          <span className={styles.eyebrowLine} aria-hidden="true" />
          {now.eyebrow}
        </p>
        <Heading className={styles.sectionTitle} id="now-title">
          <span className={styles.titleLatin}>{now.titleLatin}</span>{" "}
          <span className={`${styles.titleCn} ${styles.accentOrange}`}>
            {now.titleCn}
          </span>
        </Heading>
        <p className={styles.sectionLead}>{now.intro}</p>
      </header>

      <div className={styles.nowGrid}>
        {now.items.map((item, index) => (
          <article
            className={`${styles.nowCard} ${toneClasses[item.tone] ?? ""}`}
            data-reveal
            style={{ "--reveal-delay": `${index * 100}ms` } as CSSProperties}
            key={item.index}
          >
            <div className={styles.nowMedia} aria-hidden="true">
              <span className={styles.nowMediaLabel}>{item.tag}</span>
              <span className={styles.nowMediaIndex}>{item.index}</span>
            </div>
            <div className={styles.nowCardBody}>
              <p className={styles.nowMeta}>{item.meta}</p>
              <h3 className={styles.nowCardTitle}>{item.title}</h3>
              <p className={styles.nowCardDesc}>{item.description}</p>
              <code className={styles.nowCode}>{item.code}</code>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
