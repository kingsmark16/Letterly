import React, { useId } from "react";
import styles from "./renderer.module.css";

interface RibbonKeepsakeCoverProps {
  recipientName: string;
  letterTitle?: string;
  preview?: boolean;
  opening: boolean;
  opened: boolean;
  retying: boolean;
  onUntie: () => void;
}

function RibbonSparkIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.actionButtonIcon}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10 3.25C7.6 3.25 5.25 4.8 5.25 6.85C5.25 8.55 7.1 9.5 10 9.5C12.9 9.5 14.75 8.55 14.75 6.85C14.75 4.8 12.4 3.25 10 3.25Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 9.5L6.25 16.5M10 9.5L13.75 16.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="9.5" r="1.45" fill="currentColor" />
    </svg>
  );
}

function StarlightCrestIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.kickerIcon}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M8 1.5L9.45 6.55L14.5 8L9.45 9.45L8 14.5L6.55 9.45L1.5 8L6.55 6.55L8 1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function RibbonKeepsakeCover({
  recipientName,
  letterTitle,
  preview = false,
  opening,
  opened,
  retying,
  onUntie,
}: RibbonKeepsakeCoverProps): React.JSX.Element {
  const isDisabled = opening || (opened && !retying);
  const idPrefix = useId();
  const silkLeftId = `${idPrefix}-silk-left`;
  const silkRightId = `${idPrefix}-silk-right`;
  const silkTailId = `${idPrefix}-silk-tail`;

  return (
    <div className={styles.ribbonStage} data-ribbon-scene>
      <div className={styles.keepsakeCoverWrap} data-keepsake-cover>
        <div
          className={styles.keepsakeSheen}
          data-keepsake-sheen
          aria-hidden="true"
        />

        {/* Engraved Platinum Corner Filigree */}
        <svg
          className={styles.coverCornerTl}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M2 42V10C2 5.58 5.58 2 10 2H42"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M8 30V12C8 9.79 9.79 8 12 8H30"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
          <circle cx="11" cy="11" r="1.5" fill="currentColor" />
        </svg>
        <svg
          className={styles.coverCornerBr}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M42 2V34C42 38.42 38.42 42 34 42H2"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M36 14V32C36 34.21 34.21 36 32 36H14"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
          <circle cx="33" cy="33" r="1.5" fill="currentColor" />
        </svg>

        {/* Crossed Ice-Blue Silk Ribbon Bands */}
        <div
          className={styles.ribbonBandVertical}
          data-ribbon-band-v
          aria-hidden="true"
        />
        <div
          className={styles.ribbonBandHorizontal}
          data-ribbon-band-h
          aria-hidden="true"
        />

        <div className={styles.coverInner}>
          <p className={styles.coverKicker}>
            <StarlightCrestIcon />
            <span>Moonlit Silver Edition · For</span>
          </p>

          {preview ? (
            <p className={styles.coverRecipient}>{recipientName}</p>
          ) : (
            <h1 className={styles.coverRecipient}>{recipientName}</h1>
          )}

          {letterTitle ? (
            <p className={styles.coverSubtitle}>{letterTitle}</p>
          ) : null}

          {/* Sculpted Silk Bow + Clickable Platinum Clasp */}
          <div className={styles.ribbonBowStage}>
            <div
              className={styles.ribbonHalo}
              data-ribbon-halo
              aria-hidden="true"
            />
            <svg
              className={styles.ribbonBowSvg}
              viewBox="0 0 280 120"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <linearGradient
                  id={silkLeftId}
                  x1="18"
                  y1="26"
                  x2="136"
                  y2="78"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#1E3A8A" />
                  <stop offset="35%" stopColor="#3B82F6" />
                  <stop offset="68%" stopColor="#BAE6FD" />
                  <stop offset="100%" stopColor="#60A5FA" />
                </linearGradient>
                <linearGradient
                  id={silkRightId}
                  x1="262"
                  y1="26"
                  x2="144"
                  y2="78"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#1E3A8A" />
                  <stop offset="35%" stopColor="#3B82F6" />
                  <stop offset="68%" stopColor="#BAE6FD" />
                  <stop offset="100%" stopColor="#60A5FA" />
                </linearGradient>
                <linearGradient
                  id={silkTailId}
                  x1="140"
                  y1="56"
                  x2="140"
                  y2="116"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#93C5FD" />
                  <stop offset="55%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
              </defs>

              {/* Left Silk Loop & Tail */}
              <g data-ribbon-bow-left>
                <path
                  d="M134 56L92 108L108 102L116 114L138 64Z"
                  fill={`url(#${silkTailId})`}
                  opacity="0.92"
                />
                <path
                  d="M134 54C108 20 44 16 26 42C12 62 34 86 72 78C98 73 118 64 134 58Z"
                  fill={`url(#${silkLeftId})`}
                  stroke="#E0F2FE"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <path
                  d="M126 56C104 34 58 32 45 48C38 57 48 68 72 65C94 62 110 59 126 56Z"
                  fill="#0B132B"
                  fillOpacity="0.42"
                />
              </g>

              {/* Right Silk Loop & Tail */}
              <g data-ribbon-bow-right>
                <path
                  d="M146 56L188 108L172 102L164 114L142 64Z"
                  fill={`url(#${silkTailId})`}
                  opacity="0.92"
                />
                <path
                  d="M146 54C172 20 236 16 254 42C268 62 246 86 208 78C182 73 162 64 146 58Z"
                  fill={`url(#${silkRightId})`}
                  stroke="#E0F2FE"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <path
                  d="M154 56C176 34 222 32 235 48C242 57 232 68 208 65C186 62 170 59 154 56Z"
                  fill="#0B132B"
                  fillOpacity="0.42"
                />
              </g>
            </svg>

            <button
              type="button"
              className={styles.ribbonClaspButton}
              data-ribbon-clasp
              onClick={onUntie}
              disabled={isDisabled}
              aria-label="Untie the silk ribbon clasp to open your anniversary keepsake"
            >
              <svg
                className={styles.claspCrestSvg}
                viewBox="0 0 36 36"
                fill="none"
                aria-hidden="true"
                focusable="false"
              >
                <circle
                  cx="14.5"
                  cy="18"
                  r="6.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle
                  cx="21.5"
                  cy="18"
                  r="6.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeOpacity="0.82"
                />
                <path
                  d="M18 7.5L18.9 10.6L22 11.5L18.9 12.4L18 15.5L17.1 12.4L14 11.5L17.1 10.6L18 7.5Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          </div>

          <p className={styles.coverLead}>
            {opening
              ? "Untying the silk ribbon and unfolding your anniversary keepsake..."
              : "A private anniversary letter sealed in moonlit indigo and silver."}
          </p>

          <button
            className={styles.untieActionButton}
            data-ribbon-button
            data-opening={opening ? "true" : undefined}
            type="button"
            onClick={onUntie}
            disabled={isDisabled}
            aria-expanded={opened && !retying}
            aria-controls="letter-content"
            aria-label={
              opening
                ? "Untying the ribbon and opening your anniversary keepsake"
                : "Untie the ribbon and open your anniversary keepsake"
            }
          >
            <RibbonSparkIcon />
            <span>
              {opening ? "Unfolding keepsake..." : "Untie the ribbon"}
            </span>
          </button>

          <p className={styles.coverHint} data-opening-hint>
            Tap the silver clasp above or press Enter to untie the ribbon
          </p>
        </div>
      </div>
    </div>
  );
}
