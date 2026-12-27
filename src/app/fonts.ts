import localFont from "next/font/local";

export const archivoDisplay = localFont({
  src: [
    {
      path: "./fonts/archivo-display.woff2",
      weight: "900",
      style: "normal",
    },
    {
      path: "./fonts/archivo-display-italic.woff2",
      weight: "900",
      style: "italic",
    },
  ],
  variable: "--font-archivo",
  display: "swap",
  fallback: ["Arial Narrow", "Impact", "sans-serif"],
  declarations: [{ prop: "font-stretch", value: "72%" }],
});

export const jetbrainsMono = localFont({
  src: [
    {
      path: "./fonts/jetbrains-mono-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/jetbrains-mono-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/jetbrains-mono-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-jetbrains",
  display: "swap",
  fallback: ["Consolas", "Courier New", "monospace"],
});

export const silkscreen = localFont({
  src: [
    {
      path: "./fonts/silkscreen-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/silkscreen-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-silkscreen",
  display: "swap",
  fallback: ["monospace"],
});

export const notoSansSc = localFont({
  src: "./fonts/noto-sans-sc.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-noto",
  display: "swap",
  fallback: ["Microsoft YaHei", "PingFang SC", "Hiragino Sans GB", "sans-serif"],
});
