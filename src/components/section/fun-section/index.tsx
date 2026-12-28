import type { CSSProperties } from "react";
import Link from "next/link";
import styles from "@/app/page.module.css";
import { gameLogos } from "@/components/game/logos";
import { siteConfig } from "@/data/site";

type HeadingLevel = "h1" | "h2";

const toneClasses: Record<string, string | undefined> = {
  orange: styles.toneOrange,
  teal: styles.toneTeal,
  pink: styles.tonePink,
  lime: styles.toneLime,
  amber: styles.toneAmber,
};

export default function FunSection({
  headingLevel = "h1",
}: {
  headingLevel?: HeadingLevel;
}) {
  const { fun } = siteConfig;
  const Heading = headingLevel;
  const CardHeading = headingLevel === "h1" ? "h2" : "h3";

  return (
    <section
      className={`${styles.section} ${styles.funSection}`}
      id="fun"
      aria-labelledby="fun-title"
    >
      <header className={styles.sectionHead} data-reveal>
        <p className={styles.eyebrow}>
          <span className={styles.eyebrowLine} aria-hidden="true" />
          {fun.eyebrow}
        </p>
        <Heading className={styles.sectionTitle} id="fun-title">
          <span className={styles.titleLatin}>{fun.titleLatin}</span>{" "}
          <span className={`${styles.titleCn} ${styles.accentOrange}`}>
            {fun.titleCn}
          </span>
        </Heading>
        <p className={styles.sectionLead}>{fun.intro}</p>
      </header>

      <div className={styles.nowGrid}>
        {fun.items.map((item, index) => {
          const logoId =
            "logo" in item && typeof item.logo === "string"
              ? item.logo
              : undefined;
          const Logo = logoId ? gameLogos[logoId] : undefined;

          return (
            <Link
              className={`${styles.nowCard} ${styles.funCard} ${
                toneClasses[item.tone] ?? ""
              }`}
              href={item.href}
              key={item.href}
              prefetch={false}
              aria-label={`${item.title}：${item.action}`}
              data-reveal
              style={{ "--reveal-delay": `${index * 100}ms` } as CSSProperties}
            >
              <div
                className={styles.nowMedia}
                data-has-logo={Logo ? "true" : undefined}
                aria-hidden="true"
              >
                <span className={styles.nowMediaLabel}>{item.tag}</span>
                <span className={styles.nowMediaIndex}>{item.index}</span>
                {Logo ? (
                  <span className={styles.funMediaLogo}>
                    <Logo />
                  </span>
                ) : null}
              </div>
              <div className={styles.nowCardBody}>
                <p className={styles.nowMeta}>{item.meta}</p>
                <CardHeading className={styles.nowCardTitle}>
                  {item.title}
                </CardHeading>
                <p className={styles.nowCardDesc}>{item.description}</p>
                <code className={styles.nowCode}>{item.code}</code>
                <span className={styles.funCardAction} aria-hidden="true">
                  {item.action}
                  <span className={styles.funCardArrow}>→</span>
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
