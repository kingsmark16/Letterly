import React, { useId } from "react";
import styles from "./renderer.module.css";

interface ClaspedFolioCoverProps {
  recipientName: string;
  letterTitle?: string;
  preview?: boolean;
  opening: boolean;
  opened: boolean;
  resetting: boolean;
  onOpen: () => void;
}

function BrassBookmarkClaspIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.claspBookmarkSvg}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M8.5 5.5H19.5V22.5L14 18.4L8.5 22.5V5.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 9.5H16.5M14 9.5V14.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

function OpenBookFolioIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.actionButtonIcon}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10 4.5C8.3 3.7 5.8 3.6 3.5 4.2V15.4C5.8 14.8 8.3 14.9 10 15.8M10 4.5C11.7 3.7 14.2 3.6 16.5 4.2V15.4C14.2 14.8 11.7 14.9 10 15.8M10 4.5V15.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ClaspedFolioCover({
  recipientName,
  letterTitle,
  preview = false,
  opening,
  opened,
  resetting,
  onOpen,
}: ClaspedFolioCoverProps): React.JSX.Element {
  const isDisabled = opening || (opened && !resetting);
  const idPrefix = useId();
  const wheatGradId = `${idPrefix}-wheat-grad`;
  const ruleGradId = `${idPrefix}-rule-grad`;

  return (
    <div className={styles.folioStage} data-folio-scene>
      <div className={styles.folioShell} data-folio-shell>
        <div className={styles.folioSpine} aria-hidden="true">
          <span className={styles.folioSpineRib} />
          <span className={styles.folioSpineRib} />
          <span className={styles.folioSpineRib} />
        </div>

        {/* Inset Ivory Dedication Bookplate */}
        <div className={styles.bookplateCard} data-folio-bookplate>
          <div className={styles.bookplateInnerBorder} aria-hidden="true" />
          <p className={styles.coverKicker}>Gilded Amber · Appreciation</p>
          <p className={styles.coverForLabel}>A folio of appreciation for</p>
          {preview ? (
            <p className={styles.coverRecipient}>{recipientName}</p>
          ) : (
            <h1 className={styles.coverRecipient}>{recipientName}</h1>
          )}
          {letterTitle ? (
            <p className={styles.coverSubtitle}>{letterTitle}</p>
          ) : null}

          <div className={styles.coverFiligreeStage} aria-hidden="true">
            <svg
              className={styles.coverFiligreeSvg}
              viewBox="0 0 240 62"
              fill="none"
              focusable="false"
            >
              <defs>
                <linearGradient
                  id={wheatGradId}
                  x1="44"
                  y1="14"
                  x2="196"
                  y2="48"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#784B11" />
                  <stop offset="50%" stopColor="#B6802E" />
                  <stop offset="100%" stopColor="#D6AA62" />
                </linearGradient>
                <linearGradient
                  id={ruleGradId}
                  x1="24"
                  y1="31"
                  x2="216"
                  y2="31"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#B6802E" stopOpacity="0.18" />
                  <stop offset="50%" stopColor="#784B11" />
                  <stop offset="100%" stopColor="#B6802E" stopOpacity="0.18" />
                </linearGradient>
              </defs>

              <path
                d="M24 31H94M146 31H216"
                stroke={`url(#${ruleGradId})`}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <polygon
                points="120,14 131,31 120,48 109,31"
                fill={`url(#${wheatGradId})`}
                fillOpacity="0.2"
                stroke="#784B11"
                strokeWidth="1.4"
              />
              <circle cx="120" cy="31" r="4" fill="#784B11" />
              <ellipse
                cx="96"
                cy="25"
                rx="9"
                ry="4.2"
                transform="rotate(-22 96 25)"
                fill={`url(#${wheatGradId})`}
                fillOpacity="0.82"
              />
              <ellipse
                cx="96"
                cy="37"
                rx="9"
                ry="4.2"
                transform="rotate(22 96 37)"
                fill={`url(#${wheatGradId})`}
                fillOpacity="0.7"
              />
              <ellipse
                cx="144"
                cy="25"
                rx="9"
                ry="4.2"
                transform="rotate(22 144 25)"
                fill={`url(#${wheatGradId})`}
                fillOpacity="0.82"
              />
              <ellipse
                cx="144"
                cy="37"
                rx="9"
                ry="4.2"
                transform="rotate(-22 144 37)"
                fill={`url(#${wheatGradId})`}
                fillOpacity="0.7"
              />
            </svg>
          </div>
        </div>

        {/* Espresso Clothbound Folio Band & Brass Bookmark Clasp */}
        <div className={styles.folioBand}>
          <div className={styles.folioStitchLine} aria-hidden="true" />

          <button
            type="button"
            className={styles.brassClaspButton}
            data-clasp-button
            onClick={onOpen}
            disabled={isDisabled}
            aria-label="Unclasp the engraved brass bookmark to open your appreciation folio"
          >
            <span
              className={styles.brassClaspRing}
              data-clasp-ring
              aria-hidden="true"
            >
              <BrassBookmarkClaspIcon />
            </span>
          </button>

          <p className={styles.folioLead}>
            {opening
              ? "Unclasping the bookmark and opening your tribute folio..."
              : "A personal tribute to who you are and how much you mean, bound in warm parchment. Open when you are ready."}
          </p>

          <button
            className={styles.openFolioButton}
            data-open-folio-button
            data-opening={opening ? "true" : undefined}
            type="button"
            onClick={onOpen}
            disabled={isDisabled}
            aria-expanded={opened && !resetting}
            aria-controls="letter-content"
            aria-label={
              opening
                ? "Unclasping the bookmark to open your appreciation folio"
                : "Unclasp the brass bookmark and open your appreciation folio"
            }
          >
            <OpenBookFolioIcon />
            <span>{opening ? "Opening folio..." : "Unclasp & open folio"}</span>
          </button>

          <p className={styles.folioHint} data-opening-hint>
            Click the brass bookmark clasp or button, or press Enter to open
          </p>
        </div>
      </div>
    </div>
  );
}
