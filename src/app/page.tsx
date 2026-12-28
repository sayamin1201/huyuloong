import { Fragment } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import AboutSection from "@/components/section/about-section";
import ContactSection from "@/components/section/contact-section";
import NowSection from "@/components/section/now-section";
import PageEffects from "@/components/layout/page-effects";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import WritingSection from "@/components/section/writing-section";
import { siteConfig } from "@/data/site";
import styles from "./page.module.css";

const tickerToneClasses: Record<string, string | undefined> = {
  lime: styles.tickerLime,
  orange: styles.tickerOrange,
  default: undefined,
};

export default function Home() {
  const { hero, ticker } = siteConfig;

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
              <Link
                className={`${styles.btn} ${styles.btnPrimary}`}
                href={hero.primaryAction.href}
                prefetch={false}
              >
                {hero.primaryAction.label}
                <span className={styles.btnArrow} aria-hidden="true">
                  →
                </span>
              </Link>
              <Link
                className={`${styles.btn} ${styles.btnOutline}`}
                href={hero.secondaryAction.href}
                prefetch={false}
              >
                {hero.secondaryAction.label}
              </Link>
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

        <AboutSection />

        <div className={styles.ruleOrnament} aria-hidden="true">
          <span>✦</span>
        </div>

        <NowSection />

        <WritingSection />

        <div className={styles.ruleOrnament} aria-hidden="true">
          <span>✦</span>
        </div>

        <ContactSection />
      </main>

      <SiteFooter />
    </div>
  );
}
