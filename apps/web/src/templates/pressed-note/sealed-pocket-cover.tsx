import React, { useId } from "react";
import styles from "./renderer.module.css";

interface SealedPocketCoverProps {
  recipientName: string;
  letterTitle?: string;
  preview?: boolean;
  opening: boolean;
  opened: boolean;
  resetting: boolean;
  onOpen: () => void;
}

function SealSprigIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.sealSprigSvg}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M8.5 21.5C11.5 16.5 15 12 20.5 6.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse
        cx="11.5"
        cy="13.5"
        rx="4"
        ry="2.2"
        transform="rotate(-38 11.5 13.5)"
        fill="currentColor"
        fillOpacity="0.92"
      />
      <ellipse
        cx="16.5"
        cy="15.8"
        rx="4"
        ry="2.2"
        transform="rotate(24 16.5 15.8)"
        fill="currentColor"
        fillOpacity="0.86"
      />
      <ellipse
        cx="16.5"
        cy="9.8"
        rx="3.6"
        ry="2"
        transform="rotate(-28 16.5 9.8)"
        fill="currentColor"
        fillOpacity="0.95"
      />
    </svg>
  );
}

function EnvelopeOpenIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.actionButtonIcon}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3.5 7.5L10 3.5L16.5 7.5V15.5C16.5 16.05 16.05 16.5 15.5 16.5H4.5C3.95 16.5 3.5 16.05 3.5 15.5V7.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M3.75 7.75L10 11.75L16.25 7.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SealedPocketCover({
  recipientName,
  letterTitle,
  preview = false,
  opening,
  opened,
  resetting,
  onOpen,
}: SealedPocketCoverProps): React.JSX.Element {
  const isDisabled = opening || (opened && !resetting);
  const idPrefix = useId();
  const sprigGradId = `${idPrefix}-sprig-grad`;
  const stemGradId = `${idPrefix}-stem-grad`;

  return (
    <div className={styles.pocketStage} data-pocket-scene>
      <div className={styles.pocketShell} data-pocket-shell>
        {/* Tucked Cotton-Linen Gratitude Card Peeking Above Pocket */}
        <div className={styles.tuckedCard} data-pocket-card>
          <div className={styles.tuckedCardBorder} aria-hidden="true" />
          <p className={styles.coverKicker}>Sunlit Sage · Thank You</p>
          <p className={styles.coverForLabel}>A note of thanks for</p>
          {preview ? (
            <p className={styles.coverRecipient}>{recipientName}</p>
          ) : (
            <h1 className={styles.coverRecipient}>{recipientName}</h1>
          )}
          {letterTitle ? (
            <p className={styles.coverSubtitle}>{letterTitle}</p>
          ) : null}

          <div className={styles.coverBotanicalStage} aria-hidden="true">
            <svg
              className={styles.coverBotanicalSvg}
              viewBox="0 0 240 68"
              fill="none"
              focusable="false"
            >
              <defs>
                <linearGradient
                  id={sprigGradId}
                  x1="34"
                  y1="14"
                  x2="206"
                  y2="54"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#2E5645" />
                  <stop offset="50%" stopColor="#58816C" />
                  <stop offset="100%" stopColor="#8AA998" />
                </linearGradient>
                <linearGradient
                  id={stemGradId}
                  x1="28"
                  y1="38"
                  x2="212"
                  y2="34"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#58816C" stopOpacity="0.22" />
                  <stop offset="50%" stopColor="#2E5645" />
                  <stop offset="100%" stopColor="#58816C" stopOpacity="0.22" />
                </linearGradient>
              </defs>

              <path
                d="M28 40C84 26 156 26 212 38"
                stroke={`url(#${stemGradId})`}
                strokeWidth="1.65"
                strokeLinecap="round"
              />
              <ellipse
                cx="74"
                cy="24"
                rx="13"
                ry="7"
                transform="rotate(-22 74 24)"
                fill={`url(#${sprigGradId})`}
                fillOpacity="0.86"
              />
              <ellipse
                cx="102"
                cy="43"
                rx="13.5"
                ry="7.5"
                transform="rotate(20 102 43)"
                fill={`url(#${sprigGradId})`}
                fillOpacity="0.72"
              />
              <ellipse
                cx="134"
                cy="22"
                rx="14"
                ry="7.5"
                transform="rotate(-14 134 22)"
                fill={`url(#${sprigGradId})`}
                fillOpacity="0.9"
              />
              <ellipse
                cx="164"
                cy="44"
                rx="13"
                ry="7"
                transform="rotate(22 164 44)"
                fill={`url(#${sprigGradId})`}
                fillOpacity="0.76"
              />
              <ellipse
                cx="188"
                cy="27"
                rx="10"
                ry="5.5"
                transform="rotate(-18 188 27)"
                fill={`url(#${sprigGradId})`}
                fillOpacity="0.65"
              />
            </svg>
          </div>
        </div>

        {/* Sage Botanical Envelope Pocket Front */}
        <div className={styles.pocketFront}>
          <div className={styles.pocketFoldLines} aria-hidden="true" />

          {/* Interactive Embossed Wax Seal */}
          <button
            type="button"
            className={styles.waxSealButton}
            data-seal-button
            onClick={onOpen}
            disabled={isDisabled}
            aria-label="Break the embossed botanical seal to open your thank you note"
          >
            <span
              className={styles.waxSealRing}
              data-seal-ring
              aria-hidden="true"
            >
              <SealSprigIcon />
            </span>
          </button>

          <p className={styles.pocketLead}>
            {opening
              ? "Breaking the seal and sliding out your note..."
              : "A quiet word of gratitude, sealed on pressed cotton paper. Open when you are ready."}
          </p>

          <button
            className={styles.openNoteButton}
            data-open-note-button
            data-opening={opening ? "true" : undefined}
            type="button"
            onClick={onOpen}
            disabled={isDisabled}
            aria-expanded={opened && !resetting}
            aria-controls="letter-content"
            aria-label={
              opening
                ? "Breaking the seal to open your thank you note"
                : "Break the seal and open your thank you note"
            }
          >
            <EnvelopeOpenIcon />
            <span>
              {opening ? "Opening your note..." : "Break the seal & open"}
            </span>
          </button>

          <p className={styles.pocketHint} data-opening-hint>
            Click the embossed seal or button, or press Enter to open
          </p>
        </div>
      </div>
    </div>
  );
}
