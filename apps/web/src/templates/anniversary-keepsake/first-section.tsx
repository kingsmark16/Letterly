import { useId, type ReactNode } from "react";
import styles from "./renderer.module.css";

interface AnniversaryKeepsakeFirstSectionProps {
  letterTitle: string;
  recipientName: string;
  onRetieRibbon: () => void;
  heroActions?: ReactNode;
}

function ReplayRibbonIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.retieIcon}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4.2 7.2A5.3 5.3 0 1 1 5.6 13.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M3.2 4.2V7.4H6.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CelestialRingsMedallion(): React.JSX.Element {
  const idPrefix = useId();
  const medallionGlowId = `${idPrefix}-medallion-glow`;
  const platinumRingId = `${idPrefix}-platinum-ring`;

  return (
    <div
      className={styles.heroMedallionFrame}
      data-ak-hero-medallion
      aria-hidden="true"
    >
      <div className={styles.heroMedallionRingOuter} />
      <svg
        className={styles.heroMedallionSvg}
        viewBox="0 0 220 220"
        fill="none"
        focusable="false"
      >
        <defs>
          <radialGradient
            id={medallionGlowId}
            cx="50%"
            cy="46%"
            r="50%"
            gradientUnits="objectBoundingBox"
          >
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.28" />
            <stop offset="60%" stopColor="#3B82F6" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#070B1A" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id={platinumRingId}
            x1="46"
            y1="56"
            x2="174"
            y2="164"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="35%" stopColor="#BAE6FD" />
            <stop offset="70%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>

        <circle cx="110" cy="110" r="102" fill={`url(#${medallionGlowId})`} />
        <circle
          cx="110"
          cy="110"
          r="94"
          stroke="#CBD5E1"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <circle
          cx="110"
          cy="110"
          r="82"
          stroke="#93C5FD"
          strokeOpacity="0.22"
          strokeWidth="1"
        />

        {/* Crescent Moon Arc */}
        <path
          d="M119 42C107.4 45.2 99 55.8 99 68.4C99 83.6 111.3 96 126.5 96C132.4 96 137.9 94.1 142.4 90.9C137.7 99.6 128.5 105.5 117.9 105.5C102.5 105.5 90 93 90 77.6C90 61.1 103.3 44.8 119 42Z"
          fill={`url(#${platinumRingId})`}
          fillOpacity="0.88"
        />

        {/* Twin Intertwined Anniversary Rings */}
        <circle
          cx="92"
          cy="132"
          r="28"
          stroke={`url(#${platinumRingId})`}
          strokeWidth="2.4"
        />
        <circle
          cx="128"
          cy="132"
          r="28"
          stroke="#7DD3FC"
          strokeOpacity="0.9"
          strokeWidth="2.4"
        />

        {/* Four-Point Starlight Motifs */}
        <path
          d="M64 68L66 74L72 76L66 78L64 84L62 78L56 76L62 74L64 68Z"
          fill="#E0F2FE"
        />
        <path
          d="M162 78L163.5 82.5L168 84L163.5 85.5L162 90L160.5 85.5L156 84L160.5 82.5L162 78Z"
          fill="#BAE6FD"
        />
        <circle cx="152" cy="58" r="1.8" fill="#E2E8F0" />
        <circle cx="78" cy="172" r="1.6" fill="#93C5FD" />
        <circle cx="146" cy="176" r="1.4" fill="#CBD5E1" />
      </svg>
      <span className={styles.heroMedallionCaption}>
        Moonlit Silver · Keepsake
      </span>
    </div>
  );
}

export function AnniversaryKeepsakeFirstSection({
  letterTitle,
  recipientName,
  onRetieRibbon,
  heroActions,
}: AnniversaryKeepsakeFirstSectionProps): React.JSX.Element {
  const cleanRecipient = recipientName.trim() || "Someone Special";

  return (
    <header className={styles.heroSection}>
      <div className={styles.topBar} data-ak-header>
        <div className={styles.editionMark}>
          <span className={styles.editionDot} aria-hidden="true" />
          <span>Anniversary Keepsake</span>
        </div>

        <div className={styles.topBarActions}>
          {heroActions ? (
            <div className={styles.audioSlot}>{heroActions}</div>
          ) : null}
          <button
            type="button"
            className={styles.retieButton}
            data-retie-button
            onClick={onRetieRibbon}
          >
            <ReplayRibbonIcon />
            <span>Re-tie ribbon</span>
          </button>
        </div>
      </div>

      <div className={styles.heroGrid}>
        <div className={styles.heroEditorial} data-ak-hero-editorial>
          <p className={styles.heroEyebrow}>
            Moonlit Silver Edition · For {cleanRecipient}
          </p>
          <h2 className={styles.heroTitle}>{letterTitle}</h2>
          <p className={styles.heroLead}>
            Untied and unfolded for {cleanRecipient}. Every word, photograph,
            and shared song gathered into one lasting keepsake.
          </p>
        </div>

        <CelestialRingsMedallion />
      </div>
    </header>
  );
}
