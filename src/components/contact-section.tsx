import styles from "@/app/page.module.css";
import { siteConfig } from "@/data/site";

type HeadingLevel = "h1" | "h2";

export default function ContactSection({
  headingLevel = "h2",
}: {
  headingLevel?: HeadingLevel;
}) {
  const { contact } = siteConfig;
  const Heading = headingLevel;

  return (
    <section
      className={`${styles.section} ${styles.contactSection}`}
      id="contact"
      aria-labelledby="contact-title"
      data-reveal
    >
      <div className={styles.contactGridLayout}>
        <div>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            {contact.eyebrow}
          </p>
          <Heading className={styles.contactTitle} id="contact-title">
            {contact.titleLines.map((line) => (
              <span className={styles.titleLine} key={line}>
                {line}
              </span>
            ))}
          </Heading>
        </div>

        <div className={styles.contactCopy}>
          <p className={styles.contactLead}>{contact.lead}</p>
          <p className={styles.contactStatus}>
            <span className={styles.statusDot} aria-hidden="true" />
            {contact.status}
          </p>
          <div className={styles.contactLinks}>
            <a
              className={styles.contactItem}
              href={`mailto:${siteConfig.email}`}
              aria-label={`发送邮件至 ${siteConfig.email}`}
            >
              <span className={styles.contactLabel}>EMAIL // 邮件</span>
              <span className={styles.contactValue}>
                {siteConfig.email} <span aria-hidden="true">↗</span>
              </span>
            </a>
            <a
              className={styles.contactItem}
              href={siteConfig.github}
              target="_blank"
              rel="noreferrer"
            >
              <span className={styles.contactLabel}>GITHUB // 代码</span>
              <span className={styles.contactValue}>
                {siteConfig.githubHandle} <span aria-hidden="true">↗</span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
