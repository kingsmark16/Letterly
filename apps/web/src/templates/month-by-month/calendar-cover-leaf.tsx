import React, { useId } from "react";
import styles from "./renderer.module.css";

interface CalendarCoverLeafProps {
  recipientName: string;
  letterTitle?: string;
  preview?: boolean;
  opening: boolean;
  opened: boolean;
  resetting: boolean;
  onTurnPage: () => void;
}

function PageTurnIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.actionButtonIcon}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M5 3.5H13.5L16.5 6.5V16.5H5V3.5Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 3.5V7.5H16.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <path
        d="M7.75 11H12.75M10.5 8.75L12.75 11L10.5 13.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EucalyptusLeafMark(): React.JSX.Element {
  return (
    <svg
      className={styles.kickerIcon}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3 13C4.5 9.2 7.8 5.2 13 3C12.2 8.2 9.4 11.4 3 13Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M3 13L9.5 6.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CalendarCoverLeaf({
  recipientName,
  letterTitle,
  preview = false,
  opening,
  opened,
  resetting,
  onTurnPage,
}: CalendarCoverLeafProps): React.JSX.Element {
  const isDisabled = opening || (opened && !resetting);
  const idPrefix = useId();
  const ringGradId = `${idPrefix}-ring-grad`;
  const leafGradId = `${idPrefix}-leaf-grad`;
  const stemGradId = `${idPrefix}-stem-grad`;

  return (
    <div className={styles.calendarStage} data-calendar-scene>
      <div className={styles.calendarBoardWrap}>
        {/* Twin Brushed-Silver Calendar Binder Rings */}
        <svg
          className={styles.binderRingsSvg}
          viewBox="0 0 320 42"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient
              id={ringGradId}
              x1="0"
              y1="4"
              x2="0"
              y2="38"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F0FDFA" />
              <stop offset="45%" stopColor="#99F6E4" />
              <stop offset="80%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          {[78, 160, 242].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="31" r="6.5" fill="#051312" />
              <path
                d={`M${cx - 5} 30V14C${cx - 5} 9 ${cx + 5} 9 ${cx + 5} 14V30`}
                stroke={`url(#${ringGradId})`}
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>

        {/* Tactile Calendar Sheet */}
        <div className={styles.calendarLeaf} data-calendar-leaf>
          <div
            className={styles.calendarSheen}
            data-calendar-sheen
            aria-hidden="true"
          />

          <div className={styles.calendarTopBand}>
            <span className={styles.calendarBandLabel}>
              <EucalyptusLeafMark />
              <span>Frosted Eucalyptus · Monthsary</span>
            </span>
          </div>

          <div className={styles.calendarPerforation} aria-hidden="true" />

          <div className={styles.calendarLeafBody}>
            <p className={styles.calendarForLabel}>Another month with</p>
            {preview ? (
              <p className={styles.calendarRecipient}>{recipientName}</p>
            ) : (
              <h1 className={styles.calendarRecipient}>{recipientName}</h1>
            )}

            {letterTitle ? (
              <p className={styles.calendarSubtitle}>{letterTitle}</p>
            ) : null}

            {/* Botanical Eucalyptus Sprig Emblem */}
            <div className={styles.calendarBotanicalStage} aria-hidden="true">
              <svg
                className={styles.calendarSprigSvg}
                viewBox="0 0 240 88"
                fill="none"
                focusable="false"
              >
                <defs>
                  <linearGradient
                    id={leafGradId}
                    x1="28"
                    y1="14"
                    x2="212"
                    y2="74"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#0F766E" />
                    <stop offset="50%" stopColor="#2DD4BF" />
                    <stop offset="100%" stopColor="#99F6E4" />
                  </linearGradient>
                  <linearGradient
                    id={stemGradId}
                    x1="24"
                    y1="44"
                    x2="216"
                    y2="44"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0.25" />
                    <stop offset="50%" stopColor="#115E59" />
                    <stop
                      offset="100%"
                      stopColor="#5EEAD4"
                      stopOpacity="0.25"
                    />
                  </linearGradient>
                </defs>

                <path
                  d="M24 52C76 34 156 34 216 48"
                  stroke={`url(#${stemGradId})`}
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <ellipse
                  cx="76"
                  cy="31"
                  rx="14"
                  ry="8.5"
                  transform="rotate(-24 76 31)"
                  fill={`url(#${leafGradId})`}
                  fillOpacity="0.82"
                />
                <ellipse
                  cx="102"
                  cy="54"
                  rx="15"
                  ry="9"
                  transform="rotate(20 102 54)"
                  fill={`url(#${leafGradId})`}
                  fillOpacity="0.68"
                />
                <ellipse
                  cx="134"
                  cy="28"
                  rx="16"
                  ry="9.5"
                  transform="rotate(-14 134 28)"
                  fill={`url(#${leafGradId})`}
                  fillOpacity="0.88"
                />
                <ellipse
                  cx="164"
                  cy="55"
                  rx="14"
                  ry="8.5"
                  transform="rotate(24 164 55)"
                  fill={`url(#${leafGradId})`}
                  fillOpacity="0.72"
                />
                <ellipse
                  cx="188"
                  cy="34"
                  rx="11"
                  ry="6.5"
                  transform="rotate(-18 188 34)"
                  fill={`url(#${leafGradId})`}
                  fillOpacity="0.62"
                />
                <circle cx="52" cy="24" r="2" fill="#0F766E" opacity="0.5" />
                <circle cx="204" cy="64" r="2" fill="#0F766E" opacity="0.5" />
              </svg>
            </div>

            <p className={styles.calendarLead}>
              {opening
                ? "Turning the page to unfold your monthsary keepsake..."
                : "A quiet note kept for another month together. Turn the page when you are ready."}
            </p>

            <button
              className={styles.turnPageButton}
              data-calendar-button
              data-opening={opening ? "true" : undefined}
              type="button"
              onClick={onTurnPage}
              disabled={isDisabled}
              aria-expanded={opened && !resetting}
              aria-controls="letter-content"
              aria-label={
                opening
                  ? "Turning the calendar page to open your monthsary letter"
                  : "Turn the calendar page and open your monthsary letter"
              }
            >
              <PageTurnIcon />
              <span>
                {opening ? "Turning the page..." : "Turn the calendar page"}
              </span>
            </button>

            <p className={styles.calendarHint} data-opening-hint>
              Click the button or curled corner, or press Enter to turn the page
            </p>
          </div>

          {/* Interactive Curled Page Corner */}
          <button
            type="button"
            className={styles.calendarCornerButton}
            data-calendar-corner
            onClick={onTurnPage}
            disabled={isDisabled}
            aria-label="Peel the curled calendar corner to open your monthsary letter"
          >
            <span className={styles.calendarCornerFold} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
