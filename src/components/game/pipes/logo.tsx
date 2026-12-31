import styles from "./logo.module.css";

/**
 * 管道连接 logo v1 —— “一管通 / FLOW”.
 * 从橙色起点出发，一段青绿色折管拐两次弯抵达 lime 终点；
 * 外圈沿用细环、虚点轨道与四角色块，换成水色与流动虚线。
 */
export default function PipesLogo() {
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
        fill="var(--teal)"
        fillOpacity="0.05"
      />
      <circle
        cx="120"
        cy="120"
        r="108"
        fill="none"
        stroke="var(--teal)"
        strokeOpacity="0.24"
        strokeWidth="1.5"
      />

      <g className={styles.orbit}>
        <circle
          cx="120"
          cy="120"
          r="98"
          fill="none"
          stroke="var(--teal)"
          strokeOpacity="0.72"
          strokeWidth="1.5"
          strokeDasharray="2 10"
        />
      </g>

      <rect x="193" y="41" width="6" height="6" fill="var(--orange)" />
      <rect x="193" y="193" width="6" height="6" fill="var(--pink)" />
      <rect x="41" y="193" width="6" height="6" fill="var(--lime)" />
      <rect x="41" y="41" width="6" height="6" fill="var(--amber)" />

      {/* Z-shaped pipe: source → right → down → right → sink */}
      <path
        d="M105 74 H119 V166 H135"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="25"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M105 74 H119 V166 H135"
        fill="none"
        stroke="var(--teal)"
        strokeWidth="13"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M105 74 H119 V166 H135"
        className={styles.flowTrace}
        fill="none"
        stroke="var(--bg)"
        strokeOpacity="0.5"
        strokeWidth="2.5"
        strokeLinecap="butt"
      />

      {/* Source fixture: orange square with a play triangle */}
      <rect x="55" y="49" width="50" height="50" fill="var(--orange)" />
      <rect
        x="59.5"
        y="53.5"
        width="41"
        height="41"
        fill="none"
        stroke="var(--bg)"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <path d="M66 63 L86 74 L66 85 Z" fill="var(--bg)" />

      {/* Sink fixture: lime square with a check mark */}
      <rect x="135" y="141" width="50" height="50" fill="var(--lime)" />
      <rect
        x="139.5"
        y="145.5"
        width="41"
        height="41"
        fill="none"
        stroke="var(--bg)"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <path
        d="M146 166 L155 175 L173 154"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
