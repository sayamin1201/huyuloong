import { Fragment } from "react";
import type { CSSProperties } from "react";
import PageEffects from "@/components/page-effects";
import SiteHeader from "@/components/site-header";
import { siteConfig } from "@/data/site";
import styles from "./page.module.css";

const year = new Date().getFullYear();

const toneClasses: Record<string, string | undefined> = {
  orange: styles.toneOrange,
  teal: styles.toneTeal,
  pink: styles.tonePink,
  lime: styles.toneLime,
  amber: styles.toneAmber,
};

const tickerToneClasses: Record<string, string | undefined> = {
  lime: styles.tickerLime,
  orange: styles.tickerOrange,
  default: undefined,
};

export default function Home() {
  const { hero, ticker, about, now, writing, contact, footer } = siteConfig;

  return (
    <div className={styles.page} id="top">
      <a className={styles.skipLink} href="#main-content">
        跳到主要内容
      </a>

      <SiteHeader />
      <PageEffects />

      <main id="main-content" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <div
              className={styles.bootWindow}
              role="group"
              aria-label="启动日志：personal_site.exe --boot，欢迎来访。"
            >
              {hero.bootLines.map((line, index) => (
                <p
                  className={styles.bootLine}
                  style={{ "--i": index } as CSSProperties}
                  key={`${line.text}-${index}`}
                >
                  <span className={styles.bootPrompt}>{line.prompt}</span>{" "}
                  <span>{line.text}</span>
                  {"status" in line && line.status ? (
                    <span className={styles.bootStatus}>{line.status}</span>
                  ) : null}
                </p>
              ))}
              <span className={styles.cursor} aria-hidden="true" />
            </div>

            <h1 className={styles.heroTitle} id="hero-title">
              {hero.titleLines.map((line) => (
                <span
                  className={`${styles.heroTitleLine} ${
                    line.variant === "outline"
                      ? styles.heroTitleOutline
                      : styles.heroTitleFill
                  }`}
                  key={line.text}
                >
                  {line.text}
                </span>
              ))}
            </h1>

            <p className={styles.heroIntro}>{hero.lead}</p>

            <div className={styles.heroActions}>
              <a
                className={`${styles.btn} ${styles.btnPrimary}`}
                href={hero.primaryAction.href}
              >
                {hero.primaryAction.label}
                <span className={styles.btnArrow} aria-hidden="true">
                  →
                </span>
              </a>
              <a
                className={`${styles.btn} ${styles.btnOutline}`}
                href={hero.secondaryAction.href}
              >
                {hero.secondaryAction.label}
              </a>
            </div>
          </div>

          <div className={styles.heroPortrait}>
            <aside className={styles.profileCard} aria-label="此刻的状态">
              <p className={styles.profileLabel}>{hero.aside.label}</p>
              <div className={styles.profileArt}>
                <span className={styles.artStamp} aria-hidden="true">
                  {hero.aside.stamp}
                </span>
                <span className={styles.artGlyph} aria-hidden="true">
                  {hero.aside.glyph}
                </span>
                <p className={styles.artNote}>{hero.aside.note}</p>
              </div>
              <div className={styles.profileMeta}>
                {hero.aside.meta.map((item) => (
                  <span key={item.label}>
                    {item.label}{" "}
                    <span className={styles.metaDivider} aria-hidden="true">
                      {"//"}
                    </span>{" "}
                    {item.value}
                  </span>
                ))}
              </div>
              <span className={styles.profileBadge}>
                <span className={styles.statusDot} aria-hidden="true" />
                {hero.aside.badge}
              </span>
            </aside>
          </div>
        </section>

        <section className={styles.ticker} aria-label="最新动态">
          <div className={styles.tickerTrack}>
            {[0, 1].map((group) => (
              <div
                className={styles.tickerGroup}
                aria-hidden={group === 1 ? true : undefined}
                key={group}
              >
                {ticker.map((item, index) => (
                  <Fragment key={`${item.text}-${index}`}>
                    <span
                      className={`${styles.tickerItem} ${
                        tickerToneClasses[item.tone] ?? ""
                      }`}
                    >
                      {item.text}
                    </span>
                    <span className={styles.tickerSep} aria-hidden="true" />
                  </Fragment>
                ))}
              </div>
            ))}
          </div>
        </section>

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
              <h2 className={styles.aboutTitle} id="about-title">
                {about.titleLines.map((line) => (
                  <span className={styles.titleLine} key={line}>
                    {line}
                  </span>
                ))}
              </h2>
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

        <div className={styles.ruleOrnament} aria-hidden="true">
          <span>✦</span>
        </div>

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
            <h2 className={styles.sectionTitle} id="now-title">
              <span className={styles.titleLatin}>{now.titleLatin}</span>{" "}
              <span className={`${styles.titleCn} ${styles.accentOrange}`}>
                {now.titleCn}
              </span>
            </h2>
            <p className={styles.sectionLead}>{now.intro}</p>
          </header>

          <div className={styles.nowGrid}>
            {now.items.map((item, index) => (
              <article
                className={`${styles.nowCard} ${
                  toneClasses[item.tone] ?? ""
                }`}
                data-reveal
                style={
                  { "--reveal-delay": `${index * 100}ms` } as CSSProperties
                }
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
              <h2 className={styles.writingTitle} id="writing-title">
                {writing.titleLines.map((line) => (
                  <span className={styles.titleLine} key={line}>
                    {line}
                  </span>
                ))}
              </h2>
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

        <div className={styles.ruleOrnament} aria-hidden="true">
          <span>✦</span>
        </div>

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
              <h2 className={styles.contactTitle} id="contact-title">
                {contact.titleLines.map((line) => (
                  <span className={styles.titleLine} key={line}>
                    {line}
                  </span>
                ))}
              </h2>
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
                    {siteConfig.email}{" "}
                    <span aria-hidden="true">↗</span>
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
                    {siteConfig.githubHandle}{" "}
                    <span aria-hidden="true">↗</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <p className={styles.footerStatus}>
              <span className={styles.footerPrompt} aria-hidden="true">
                &gt;
              </span>{" "}
              {footer.status}
              <span className={styles.footerDim}>{" // "}{footer.note}</span>
            </p>
            <a className={styles.footerTopLink} href="#top">
              {footer.backToTop}
              <span aria-hidden="true">↑</span>
            </a>
          </div>
          <div className={styles.footerBottom}>
            <span>
              © {year} {siteConfig.name}
            </span>
            <span className={styles.footerNote}>{footer.noteEn}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
