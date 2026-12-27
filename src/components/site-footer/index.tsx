import styles from "@/app/page.module.css";
import { siteConfig } from "@/data/site";

const year = new Date().getFullYear();

export default function SiteFooter() {
  const { footer } = siteConfig;

  return (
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
  );
}
