"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/data/site";
import styles from "./site-header.module.css";

const sectionIds = siteConfig.nav.map((item) => item.href.slice(1));
const year = new Date().getFullYear();

function GitHubIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="19"
      height="19"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.5 7.5 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
      />
    </svg>
  );
}

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-38% 0px -54% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.5) {
        setActiveId("");
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    document.body.classList.add("menu-open");
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1151px)");
    const onDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);

    return () => {
      document.body.classList.remove("menu-open");
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [menuOpen]);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a
          className={styles.brand}
          href="#top"
          aria-label={`${siteConfig.name} — 首页`}
        >
          <span className={styles.brandMark} aria-hidden="true" />
          <span className={styles.brandWord}>{siteConfig.brand}</span>
        </a>

        <nav className={styles.desktopNav} aria-label="主导航">
          {siteConfig.nav.map((item) => {
            const id = item.href.slice(1);
            const isActive = activeId === id;

            return (
              <a
                key={item.href}
                className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className={styles.actions}>
          <a
            className={styles.githubButton}
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer"
          >
            <GitHubIcon />
            <span>GitHub</span>
          </a>
          <button
            className={styles.menuToggle}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={styles.menuBar} aria-hidden="true" />
            <span className={styles.menuBar} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className={styles.mobileMenu}
        id="mobile-menu"
        hidden={!menuOpen}
      >
        <nav className={styles.mobileNav} aria-label="移动端导航">
          {siteConfig.nav.map((item, index) => (
            <a
              key={item.href}
              className={styles.mobileLink}
              href={item.href}
              onClick={() => setMenuOpen(false)}
            >
              <span className={styles.mobileIndex}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{item.label}</span>
              <span className={styles.mobileArrow} aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </nav>
        <div className={styles.mobileFooter}>
          <a
            className={styles.mobileGithub}
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer"
          >
            <GitHubIcon />
            <span>GitHub</span>
          </a>
          <span className={styles.mobileNote}>
            © {year} {siteConfig.name}
          </span>
        </div>
      </div>
    </header>
  );
}
