import styles from "./logo.module.css";

/**
 * 2048 logo v1 —— “二生四 / DOUBLE UP”.
 * 两枚同款的 2 方块向中间靠拢，在中缝相加，下方落成一枚明亮的 4；
 * 外圈沿用「对星」的细环、虚点轨道与四角色块，作为同系列游戏的家族感。
 */
export default function Game2048Logo() {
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
        fill="var(--amber)"
        fillOpacity="0.05"
      />
      <circle
        cx="120"
        cy="120"
        r="108"
        fill="none"
        stroke="var(--amber)"
        strokeOpacity="0.24"
        strokeWidth="1.5"
      />

      <g className={styles.orbit}>
        <circle
          cx="120"
          cy="120"
          r="98"
          fill="none"
          stroke="var(--amber)"
          strokeOpacity="0.72"
          strokeWidth="1.5"
          strokeDasharray="2 10"
        />
      </g>

      <rect x="193" y="41" width="6" height="6" fill="var(--orange)" />
      <rect x="193" y="193" width="6" height="6" fill="var(--pink)" />
      <rect x="41" y="193" width="6" height="6" fill="var(--teal)" />
      <rect x="41" y="41" width="6" height="6" fill="var(--lime)" />

      <g fill="var(--orange)">
        <rect x="115" y="72" width="10" height="4" />
        <rect x="118" y="69" width="4" height="10" />
      </g>

      <g transform="rotate(-6 86 74)">
        <rect
          x="58"
          y="46"
          width="56"
          height="56"
          fill="var(--bg-soft)"
          stroke="var(--amber)"
          strokeWidth="2.5"
        />
        <rect
          x="63"
          y="51"
          width="46"
          height="46"
          fill="none"
          stroke="var(--amber)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <text
          x="86"
          y="74"
          textAnchor="middle"
          dominantBaseline="central"
          className={`${styles.digit} ${styles.smallDigit}`}
        >
          2
        </text>
        <rect x="63" y="51" width="5" height="5" fill="var(--orange)" />
      </g>

      <g transform="rotate(6 154 74)">
        <rect
          x="126"
          y="46"
          width="56"
          height="56"
          fill="var(--bg-soft)"
          stroke="var(--amber)"
          strokeWidth="2.5"
        />
        <rect
          x="131"
          y="51"
          width="46"
          height="46"
          fill="none"
          stroke="var(--amber)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <text
          x="154"
          y="74"
          textAnchor="middle"
          dominantBaseline="central"
          className={`${styles.digit} ${styles.smallDigit}`}
        >
          2
        </text>
        <rect x="131" y="51" width="5" height="5" fill="var(--orange)" />
      </g>

      <path
        d="M114 104 L120 111 L126 104"
        fill="none"
        stroke="var(--amber)"
        strokeWidth="2"
      />

      <g>
        <rect x="75" y="116" width="90" height="90" fill="var(--amber)" />
        <rect
          x="81"
          y="122"
          width="78"
          height="78"
          fill="none"
          stroke="var(--bg)"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <text
          x="120"
          y="161"
          textAnchor="middle"
          dominantBaseline="central"
          className={`${styles.digit} ${styles.bigDigit}`}
        >
          4
        </text>
        <rect x="81" y="122" width="6" height="6" fill="var(--orange)" />
      </g>
    </svg>
  );
}
