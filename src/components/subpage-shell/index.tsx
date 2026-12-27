import Link from "next/link";
import type { ReactNode } from "react";
import PageEffects from "../page-effects";
import SiteFooter from "../site-footer";
import SiteHeader from "../site-header";
import styles from "./subpage-shell.module.css";

export default function SubpageShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page} id="top">
      <a className={styles.skipLink} href="#main-content">
        跳到主要内容
      </a>

      <SiteHeader />
      <PageEffects />

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <div className={styles.topbar}>
          <Link className={styles.backLink} href="/" prefetch={false}>
            <span aria-hidden="true">←</span>
            返回首页
          </Link>
        </div>
        <div className={styles.content}>{children}</div>
      </main>

      <SiteFooter />
    </div>
  );
}
