import type { Metadata } from "next";
import type { Viewport } from "next";
import { resolveSiteUrl } from "@/config/deployment";
import { siteConfig } from "@/data/site";
import {
  archivoDisplay,
  jetbrainsMono,
  notoSansSc,
  silkscreen,
} from "./fonts";
import "./globals.css";

const siteUrl = resolveSiteUrl(process.env);
const pageTitle = `${siteConfig.name}｜个人主页`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: pageTitle,
    template: `%s｜${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: `${siteConfig.name}的个人主页`,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  keywords: ["个人主页", "个人博客", "Next.js", "GitHub Pages"],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: siteUrl,
    siteName: pageTitle,
    title: pageTitle,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary",
    title: pageTitle,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#14110f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={`${archivoDisplay.variable} ${jetbrainsMono.variable} ${notoSansSc.variable} ${silkscreen.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
