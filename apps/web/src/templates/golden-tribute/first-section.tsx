import { useId, type ReactNode } from "react";
import styles from "./renderer.module.css";

interface GoldenTributeFirstSectionProps {
  letterTitle: string;
  recipientName: string;
  onCloseFolio: () => void;
  heroActions?: ReactNode;
}

function CloseFolioIcon(): React.JSX.Element {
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

function GildedBookplateCrest(): React.JSX.Element {
  const idPrefix = useId();
  const haloId = `${idPrefix}-amber-halo`;
  const brassId = `${idPrefix}-amber-brass`;

  return (
    <div
      className={styles.heroCrestFrame}
      data-gt-hero-crest
      aria-hidden="true"
    >
      <div className={styles.heroCrestInnerBorder} />
      <svg
        className={styles.heroCrestSvg}
        viewBox="0 0 220 220"
        fill="none"
        focusable="false"
      >
        <defs>
          <radialGradient
            id={haloId}
            cx="50%"
            cy="48%"
            r="50%"
            gradientUnits="objectBoundingBox"
          >
            <stop offset="0%" stopColor="#EAD6AE" stopOpacity="0.65" />
            <stop offset="62%" stopColor="#F5EBDA" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFFDFA" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id={brassId}
            x1="56"
            y1="48"
            x2="164"
            y2="172"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#5C390B" />
            <stop offset="52%" stopColor="#9E6A1E" />
            <stop offset="100%" stopColor="#D6A554" />
          </linearGradient>
        </defs>

        <circle cx="110" cy="110" r="98" fill={`url(#${haloId})`} />
        <circle
          cx="110"
          cy="110"
          r="84"
          stroke="#8B5E1D"
          strokeOpacity="0.3"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <circle
          cx="110"
          cy="110"
          r="70"
          fill="#FFFDFA"
          stroke="#C8A772"
          strokeWidth="1.4"
        />

        {/* Open Dedication Folio & Golden Bookmark Ribbon */}
        <path
          d="M110 74C95 67 76 67 62 73V144C76 138 95 138 110 146M110 74C125 67 144 67 158 73V144C144 138 125 138 110 146M110 74V146"
          stroke={`url(#${brassId})`}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M123 70V122L130 116L137 122V70"
          fill={`url(#${brassId})`}
          fillOpacity="0.88"
        />
        <path
          d="M74 92H98M74 104H96M74 116H92"
          stroke="#8B5E1D"
          strokeOpacity="0.55"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span className={styles.heroCrestCaption}>
        Gilded Amber · Tribute Edition
      </span>
    </div>
  );
}

export function GoldenTributeFirstSection({
  letterTitle,
  recipientName,
  onCloseFolio,
  heroActions,
}: GoldenTributeFirstSectionProps): React.JSX.Element {
  const cleanRecipient = recipientName.trim() || "Someone Special";

  return (
    <header className={styles.heroSection}>
      <div className={styles.topBar} data-gt-header>
        <div className={styles.editionMark}>
          <span className={styles.editionDot} aria-hidden="true" />
          <span>Golden Tribute</span>
        </div>

        <div className={styles.topBarActions}>
          {heroActions ? (
            <div className={styles.audioSlot}>{heroActions}</div>
          ) : null}
          <button
            type="button"
            className={styles.replayButton}
            data-replay-button
            onClick={onCloseFolio}
          >
            <CloseFolioIcon />
            <span>Close folio cover</span>
          </button>
        </div>
      </div>

      <div className={styles.heroGrid}>
        <div className={styles.heroEditorial} data-gt-hero-editorial>
          <p className={styles.heroEyebrow}>
            Gilded Amber Edition · For {cleanRecipient}
          </p>
          <h2 className={styles.heroTitle}>{letterTitle}</h2>
          <p className={styles.heroLead}>
            Dedicated to {cleanRecipient}. A lasting folio to honor who you are,
            recognize everything you bring to the people around you, and put
            deep appreciation into words.
          </p>
        </div>

        <GildedBookplateCrest />
      </div>
    </header>
  );
}
