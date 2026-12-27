import { siteConfig } from "@/data/site";
import styles from "./page.module.css";

const year = new Date().getFullYear();

export default function Home() {
  const { hero, about, now, writing, contact, footer } = siteConfig;

  return (
    <div className={styles.page} id="top">
      <a className={styles.skipLink} href="#main-content">
        跳到主要内容
      </a>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a
            className={styles.brand}
            href="#top"
            aria-label={`${siteConfig.name}，回到页面顶部`}
          >
            <span className={styles.brandMark} aria-hidden="true" />
            <span className={styles.brandText}>{siteConfig.name}</span>
          </a>

          <nav className={styles.nav} aria-label="页面导航">
            <ul className={styles.navList}>
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <a className={styles.navLink} href={item.href}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              {hero.eyebrow}
            </p>

            <h1 className={styles.title} id="hero-title">
              {hero.titleLines.map((line, index) => (
                <span
                  className={
                    index === hero.titleLines.length - 1
                      ? `${styles.titleLine} ${styles.titleAccent}`
                      : styles.titleLine
                  }
                  key={line}
                >
                  {line}
                </span>
              ))}
            </h1>

            <p className={styles.lead}>{hero.lead}</p>

            <div className={styles.actions}>
              <a className={styles.primaryAction} href={hero.primaryAction.href}>
                {hero.primaryAction.label}
                <span className={styles.actionArrow} aria-hidden="true">
                  →
                </span>
              </a>
              <a
                className={styles.secondaryAction}
                href={hero.secondaryAction.href}
              >
                {hero.secondaryAction.label}
                <span aria-hidden="true">↓</span>
              </a>
            </div>

            <ul className={styles.keywords} aria-label="关注的话题">
              {hero.keywords.map((keyword) => (
                <li key={keyword}>{keyword}</li>
              ))}
            </ul>
          </div>

          <aside className={styles.heroAside} aria-label="此刻的状态">
            <div className={styles.asideHeader}>
              <span className={styles.asideHeaderLabel}>
                {hero.aside.label}
              </span>
              <span>{hero.aside.index}</span>
            </div>

            <div className={styles.asideArt} aria-hidden="true">
              <span className={styles.asideSun} />
              <span className={styles.asideHillBack} />
              <span className={styles.asideHillFront} />
              <span className={styles.asideStamp}>{hero.aside.stamp}</span>
              <span className={styles.asideGlyph}>{hero.aside.glyph}</span>
            </div>

            <div className={styles.asideBody}>
              <p className={styles.asideNote}>{hero.aside.note}</p>
              <dl className={styles.asideMeta}>
                {hero.aside.meta.map((item) => (
                  <div className={styles.asideMetaItem} key={item.label}>
                    <dt className={styles.asideMetaLabel}>{item.label}</dt>
                    <dd className={styles.asideMetaValue}>{item.value}</dd>
                  </div>
                ))}
              </dl>
              <p className={styles.asideFooter}>{hero.aside.footer}</p>
            </div>
          </aside>
        </section>

        <section
          className={styles.section}
          id="about"
          aria-labelledby="about-title"
        >
          <div className={styles.aboutLayout}>
            <div className={styles.aboutHeading}>
              <p className={styles.sectionLabel}>{about.label}</p>
              <h2 className={styles.aboutTitle} id="about-title">
                {about.titleLines.map((line) => (
                  <span className={styles.titleLine} key={line}>
                    {line}
                  </span>
                ))}
              </h2>
              <svg
                className={styles.aboutMark}
                viewBox="0 0 100 100"
                aria-hidden="true"
              >
                <g
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2.6"
                >
                  <path d="M50 10v22M50 68v22M10 50h22M68 50h22M22 22l15 15M63 63l15 15M78 22 63 37M37 63 22 78" />
                </g>
                <circle cx="50" cy="50" r="6" fill="currentColor" />
              </svg>
            </div>

            <div className={styles.aboutBody}>
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <dl className={styles.facts}>
                {about.facts.map((fact) => (
                  <div className={styles.fact} key={fact.label}>
                    <dt className={styles.factLabel}>{fact.label}</dt>
                    <dd className={styles.factValue}>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section
          className={styles.section}
          id="now"
          aria-labelledby="now-title"
        >
          <div className={styles.nowHeader}>
            <div>
              <p className={styles.sectionLabel}>{now.label}</p>
              <h2 className={styles.nowTitle} id="now-title">
                {now.titleLines.map((line) => (
                  <span className={styles.titleLine} key={line}>
                    {line}
                  </span>
                ))}
              </h2>
            </div>
            <p className={styles.nowIntro}>{now.intro}</p>
          </div>

          <ol className={styles.nowList}>
            {now.items.map((item) => (
              <li className={styles.nowItem} key={item.index}>
                <span className={styles.nowIndex} aria-hidden="true">
                  {item.index}
                </span>
                <div className={styles.nowItemCopy}>
                  <span className={styles.nowTag}>{item.tag}</span>
                  <h3 className={styles.nowItemTitle}>{item.title}</h3>
                </div>
                <p className={styles.nowItemDescription}>{item.description}</p>
                <span className={styles.nowMarker} aria-hidden="true" />
              </li>
            ))}
          </ol>
        </section>

        <section
          className={styles.section}
          id="writing"
          aria-labelledby="writing-title"
        >
          <div className={styles.writingPanel}>
            <div className={styles.writingCopy}>
              <p className={styles.sectionLabel}>{writing.label}</p>
              <h2 className={styles.writingTitle} id="writing-title">
                {writing.titleLines.map((line) => (
                  <span className={styles.titleLine} key={line}>
                    {line}
                  </span>
                ))}
              </h2>
              <p className={styles.writingIntro}>{writing.intro}</p>
            </div>

            <div className={styles.emptyCard}>
              <span className={styles.emptyTag}>{writing.empty.tag}</span>
              <div className={styles.emptyBody}>
                <span className={styles.emptyGlyph} aria-hidden="true">
                  {writing.empty.glyph}
                </span>
                <div>
                  <h3 className={styles.emptyTitle}>{writing.empty.title}</h3>
                  <p className={styles.emptyText}>{writing.empty.description}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          className={`${styles.section} ${styles.contactSection}`}
          id="contact"
          aria-labelledby="contact-title"
        >
          <div className={styles.contactPanel}>
            <div className={styles.contactCopy}>
              <p className={`${styles.sectionLabel} ${styles.labelOnDark}`}>
                {contact.label}
              </p>
              <h2 className={styles.contactTitle} id="contact-title">
                {contact.titleLines.map((line) => (
                  <span className={styles.titleLine} key={line}>
                    {line}
                  </span>
                ))}
              </h2>
            </div>
            <div className={styles.contactAside}>
              <p className={styles.contactLead}>{contact.lead}</p>
              <a
                className={styles.emailLink}
                href={`mailto:${siteConfig.email}`}
                aria-label={`发送邮件至 ${siteConfig.email}`}
              >
                <span className={styles.emailText}>{siteConfig.email}</span>
                <span className={styles.emailIcon} aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p className={styles.footerNote}>
          © {year} {siteConfig.name} · {footer.note}
        </p>
        <a className={styles.backToTop} href="#top">
          {footer.backToTop}
          <span className={styles.backToTopArrow} aria-hidden="true">
            ↑
          </span>
        </a>
      </footer>
    </div>
  );
}
