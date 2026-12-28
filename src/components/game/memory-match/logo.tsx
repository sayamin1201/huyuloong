import styles from "./logo.module.css";

/**
 * 记忆配对 logo v1 —— “对星 / MATCHED PAIR”.
 * 两枚同款星芒卡片向外轻倾，底部由对勾像素徽章扣合成一对；
 * 外圈是带刻度的记忆轨道，四角的小色块呼应四种基础色调。
 */
export default function MemoryMatchLogo() {
  return (
    <svg
      viewBox="0 0 240 240"
      role="presentation"
      focusable="false"
      aria-hidden="true"
    >
      <circle
        cx="120"
        cy="120"
        r="110"
        fill="var(--lime)"
        fillOpacity="0.045"
      />
      <circle
        cx="120"
        cy="120"
        r="108"
        fill="none"
        stroke="var(--lime)"
        strokeOpacity="0.24"
        strokeWidth="1.5"
      />

      <g className={styles.orbit}>
        <circle
          cx="120"
          cy="120"
          r="98"
          fill="none"
          stroke="var(--lime)"
          strokeOpacity="0.7"
          strokeWidth="1.5"
          strokeDasharray="2 10"
        />
      </g>

      <rect x="193" y="41" width="6" height="6" fill="var(--orange)" />
      <rect x="193" y="193" width="6" height="6" fill="var(--pink)" />
      <rect x="41" y="193" width="6" height="6" fill="var(--teal)" />
      <rect x="41" y="41" width="6" height="6" fill="var(--amber)" />

      <g transform="rotate(-11 82 118)">
        <rect
          x="46"
          y="68"
          width="72"
          height="100"
          fill="var(--bg-soft)"
          stroke="var(--lime)"
          strokeWidth="2.5"
        />
        <rect
          x="52"
          y="74"
          width="60"
          height="88"
          fill="none"
          stroke="var(--lime)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <circle cx="82" cy="118" r="31" fill="var(--lime)" fillOpacity="0.08" />
        <path
          d="M82 93 C 84.6 108.2, 91.8 115.4, 107 118 C 91.8 120.6, 84.6 127.8, 82 143 C 79.4 127.8, 72.2 120.6, 57 118 C 72.2 115.4, 79.4 108.2, 82 93 Z"
          fill="var(--lime)"
        />
        <rect x="57" y="79" width="6" height="6" fill="var(--orange)" />
      </g>

      <g transform="rotate(11 158 118)">
        <rect
          x="122"
          y="68"
          width="72"
          height="100"
          fill="var(--bg-soft)"
          stroke="var(--lime)"
          strokeWidth="2.5"
        />
        <rect
          x="128"
          y="74"
          width="60"
          height="88"
          fill="none"
          stroke="var(--lime)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <circle cx="158" cy="118" r="31" fill="var(--lime)" fillOpacity="0.08" />
        <path
          d="M158 93 C 160.6 108.2, 167.8 115.4, 183 118 C 167.8 120.6, 160.6 127.8, 158 143 C 155.4 127.8, 148.2 120.6, 133 118 C 148.2 115.4, 155.4 108.2, 158 93 Z"
          fill="var(--lime)"
        />
        <rect x="133" y="79" width="6" height="6" fill="var(--orange)" />
      </g>

      <g transform="translate(99 161)">
        <rect width="42" height="42" fill="var(--lime)" />
        <rect
          x="3.5"
          y="3.5"
          width="35"
          height="35"
          fill="none"
          stroke="var(--bg)"
          strokeOpacity="0.25"
          strokeWidth="1"
        />
        <path
          d="M10 21 L18 29 L32 12"
          fill="none"
          stroke="var(--bg)"
          strokeLinecap="square"
          strokeLinejoin="miter"
          strokeWidth="3.5"
        />
      </g>
    </svg>
  );
}
