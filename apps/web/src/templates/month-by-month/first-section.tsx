import { useId, type ReactNode } from "react";
import styles from "./renderer.module.css";

interface MonthByMonthFirstSectionProps {
  letterTitle: string;
  recipientName: string;
  onTurnBackCalendar: () => void;
  heroActions?: ReactNode;
}

function TurnBackIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.replayIcon}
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

function EucalyptusCalendarMedallion(): React.JSX.Element {
  const idPrefix = useId();
  const glowId = `${idPrefix}-eucalyptus-glow`;
  const foilId = `${idPrefix}-seafoam-foil`;

  return (
    <div
      className={styles.heroMedallionFrame}
      data-mbm-hero-medallion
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
            id={glowId}
            cx="50%"
            cy="46%"
            r="50%"
            gradientUnits="objectBoundingBox"
          >
            <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0.26" />
            <stop offset="60%" stopColor="#14B8A6" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#051312" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id={foilId}
            x1="44"
            y1="52"
            x2="176"
            y2="168"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F0FDFA" />
            <stop offset="40%" stopColor="#99F6E4" />
            <stop offset="75%" stopColor="#5EEAD4" />
            <stop offset="100%" stopColor="#CCFBF1" />
          </linearGradient>
        </defs>

        <circle cx="110" cy="110" r="102" fill={`url(#${glowId})`} />
        <circle
          cx="110"
          cy="110"
          r="92"
          stroke="#99F6E4"
          strokeOpacity="0.26"
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        {/* Minimal Desk Calendar Silhouette */}
        <rect
          x="64"
          y="64"
          width="92"
          height="94"
          rx="14"
          stroke={`url(#${foilId})`}
          strokeWidth="2"
          fill="#061816"
          fillOpacity="0.72"
        />
        <line
          x1="64"
          y1="92"
          x2="156"
          y2="92"
          stroke="#5EEAD4"
          strokeOpacity="0.48"
          strokeWidth="1.5"
        />
        <path
          d="M86 55V72M110 55V72M134 55V72"
          stroke={`url(#${foilId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Frosted Eucalyptus Sprig Inside Calendar */}
        <path
          d="M84 138C98 122 114 114 136 106"
          stroke="#99F6E4"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <ellipse
          cx="97"
          cy="116"
          rx="9"
          ry="5.5"
          transform="rotate(-28 97 116)"
          fill="#5EEAD4"
          fillOpacity="0.85"
        />
        <ellipse
          cx="118"
          cy="128"
          rx="9"
          ry="5.5"
          transform="rotate(24 118 128)"
          fill="#2DD4BF"
          fillOpacity="0.8"
        />
        <ellipse
          cx="126"
          cy="108"
          rx="8"
          ry="5"
          transform="rotate(-18 126 108)"
          fill="#CCFBF1"
          fillOpacity="0.9"
        />
      </svg>
      <span className={styles.heroMedallionCaption}>
        Frosted Eucalyptus · Keepsake
      </span>
    </div>
  );
}

export function MonthByMonthFirstSection({
  letterTitle,
  recipientName,
  onTurnBackCalendar,
  heroActions,
}: MonthByMonthFirstSectionProps): React.JSX.Element {
  const cleanRecipient = recipientName.trim() || "Someone Special";

  return (
    <header className={styles.heroSection}>
      <div className={styles.topBar} data-mbm-header>
        <div className={styles.editionMark}>
          <span className={styles.editionDot} aria-hidden="true" />
          <span>Month by Month</span>
        </div>

        <div className={styles.topBarActions}>
          {heroActions ? (
            <div className={styles.audioSlot}>{heroActions}</div>
          ) : null}
          <button
            type="button"
            className={styles.replayButton}
            data-replay-button
            onClick={onTurnBackCalendar}
          >
            <TurnBackIcon />
            <span>Turn back calendar</span>
          </button>
        </div>
      </div>

      <div className={styles.heroGrid}>
        <div className={styles.heroEditorial} data-mbm-hero-editorial>
          <p className={styles.heroEyebrow}>
            Frosted Eucalyptus Edition · For {cleanRecipient}
          </p>
          <h2 className={styles.heroTitle}>{letterTitle}</h2>
          <p className={styles.heroLead}>
            Turned and opened for {cleanRecipient}. Another month of small
            rituals, favorite frames, and words saved just for us.
          </p>
        </div>

        <EucalyptusCalendarMedallion />
      </div>
    </header>
  );
}
