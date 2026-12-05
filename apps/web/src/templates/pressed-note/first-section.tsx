import { useId, type ReactNode } from "react";
import styles from "./renderer.module.css";

interface PressedNoteFirstSectionProps {
  letterTitle: string;
  recipientName: string;
  onTuckNoteBack: () => void;
  heroActions?: ReactNode;
}

function TuckBackIcon(): React.JSX.Element {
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

function PressedBotanicalCrest(): React.JSX.Element {
  const idPrefix = useId();
  const haloId = `${idPrefix}-sage-halo`;
  const leafId = `${idPrefix}-sage-leaf`;

  return (
    <div
      className={styles.heroCrestFrame}
      data-pn-hero-crest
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
            <stop offset="0%" stopColor="#C8DBD0" stopOpacity="0.6" />
            <stop offset="62%" stopColor="#E3ECE6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FDFCFA" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id={leafId}
            x1="60"
            y1="44"
            x2="162"
            y2="174"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#21392E" />
            <stop offset="52%" stopColor="#3F6755" />
            <stop offset="100%" stopColor="#779A87" />
          </linearGradient>
        </defs>

        <circle cx="110" cy="110" r="98" fill={`url(#${haloId})`} />
        <circle
          cx="110"
          cy="110"
          r="84"
          stroke="#4A6B5C"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <circle
          cx="110"
          cy="110"
          r="70"
          fill="#FAF8F4"
          stroke="#A8C0B2"
          strokeWidth="1.4"
        />

        {/* Pressed Olive & Sage Botanical Sprig */}
        <path
          d="M84 156C96 126 112 96 136 66"
          stroke="#2E5645"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse
          cx="95"
          cy="126"
          rx="14"
          ry="7.5"
          transform="rotate(-48 95 126)"
          fill={`url(#${leafId})`}
          fillOpacity="0.86"
        />
        <ellipse
          cx="120"
          cy="132"
          rx="14"
          ry="7.5"
          transform="rotate(26 120 132)"
          fill={`url(#${leafId})`}
          fillOpacity="0.72"
        />
        <ellipse
          cx="104"
          cy="98"
          rx="14"
          ry="7.5"
          transform="rotate(-42 104 98)"
          fill={`url(#${leafId})`}
          fillOpacity="0.92"
        />
        <ellipse
          cx="128"
          cy="106"
          rx="13.5"
          ry="7"
          transform="rotate(28 128 106)"
          fill={`url(#${leafId})`}
          fillOpacity="0.78"
        />
        <ellipse
          cx="124"
          cy="76"
          rx="12"
          ry="6.5"
          transform="rotate(-24 124 76)"
          fill={`url(#${leafId})`}
          fillOpacity="0.88"
        />
      </svg>
      <span className={styles.heroCrestCaption}>
        Sunlit Sage · Gratitude Edition
      </span>
    </div>
  );
}

export function PressedNoteFirstSection({
  letterTitle,
  recipientName,
  onTuckNoteBack,
  heroActions,
}: PressedNoteFirstSectionProps): React.JSX.Element {
  const cleanRecipient = recipientName.trim() || "Someone Special";

  return (
    <header className={styles.heroSection}>
      <div className={styles.topBar} data-pn-header>
        <div className={styles.editionMark}>
          <span className={styles.editionDot} aria-hidden="true" />
          <span>Pressed Note</span>
        </div>

        <div className={styles.topBarActions}>
          {heroActions ? (
            <div className={styles.audioSlot}>{heroActions}</div>
          ) : null}
          <button
            type="button"
            className={styles.replayButton}
            data-replay-button
            onClick={onTuckNoteBack}
          >
            <TuckBackIcon />
            <span>Tuck note back in</span>
          </button>
        </div>
      </div>

      <div className={styles.heroGrid}>
        <div className={styles.heroEditorial} data-pn-hero-editorial>
          <p className={styles.heroEyebrow}>
            Sunlit Sage Edition · For {cleanRecipient}
          </p>
          <h2 className={styles.heroTitle}>{letterTitle}</h2>
          <p className={styles.heroLead}>
            Unsealed with gratitude for {cleanRecipient}. A small keepsake to
            pause, remember your kindness, and put real thanks into lasting
            words.
          </p>
        </div>

        <PressedBotanicalCrest />
      </div>
    </header>
  );
}
