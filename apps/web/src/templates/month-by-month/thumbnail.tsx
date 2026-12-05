import React from "react";

export function MonthByMonthThumbnail({
  id,
  letterTitle,
}: {
  id: string;
  letterTitle?: string;
}): React.JSX.Element {
  const title = letterTitle?.trim() || "Another month side by side";
  const headingId = `${id}-heading`;
  const ringGradId = `${id}-ringGrad`;
  const leafGradId = `${id}-leafGrad`;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "12px 12px 8px",
        background:
          "radial-gradient(circle at 50% 20%, rgba(94, 234, 212, 0.2), rgba(20, 184, 166, 0.08) 46%, transparent 74%), linear-gradient(165deg, #051312 0%, #0a2522 54%, #061816 100%)",
        color: "#0b2220",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "332px",
          paddingTop: "10px",
          margin: "0 auto",
        }}
      >
        {/* Brushed-Silver Calendar Rings */}
        <svg
          aria-hidden="true"
          width="176"
          height="22"
          viewBox="0 0 176 22"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 3,
            display: "block",
          }}
        >
          <defs>
            <linearGradient
              id={ringGradId}
              x1="0"
              y1="2"
              x2="0"
              y2="20"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f0fdfa" />
              <stop offset="50%" stopColor="#99f6e4" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
          {[36, 88, 140].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="16" r="3.6" fill="#051312" />
              <path
                d={`M${cx - 2.8} 15.5V7.5C${cx - 2.8} 4.5 ${cx + 2.8} 4.5 ${cx + 2.8} 7.5V15.5`}
                stroke={`url(#${ringGradId})`}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>

        <section
          aria-labelledby={headingId}
          style={{
            position: "relative",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            borderRadius: "14px",
            background: "linear-gradient(180deg, #f7fbfa 0%, #ecf6f4 100%)",
            border: "1px solid rgba(153, 246, 228, 0.55)",
            boxShadow:
              "0 14px 36px rgba(2, 10, 9, 0.68), 0 4px 0 -2px rgba(204, 251, 241, 0.35)",
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {/* Deep Pine Calendar Top Strip */}
          <div
            style={{
              width: "100%",
              padding: "13px 10px 6px",
              background: "linear-gradient(180deg, #0b2c28 0%, #113e38 100%)",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "1.5px 9px",
                borderRadius: "999px",
                background: "rgba(5, 19, 18, 0.65)",
                border: "1px solid rgba(153, 246, 228, 0.35)",
                color: "#ccfbf1",
                fontSize: "0.56rem",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              Frosted Eucalyptus · Monthsary
            </span>
          </div>

          {/* Body */}
          <div
            style={{
              width: "100%",
              padding: "8px 14px 10px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "5px",
              boxSizing: "border-box",
            }}
          >
            <h2
              id={headingId}
              style={{
                margin: "0",
                color: "#0b2220",
                fontFamily: "var(--font-display, serif)",
                fontSize: "1.06rem",
                fontWeight: 600,
                lineHeight: 1.15,
                letterSpacing: "-0.01em",
                maxWidth: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </h2>

            {/* Eucalyptus Botanical Sprig */}
            <svg
              aria-hidden="true"
              width="136"
              height="44"
              viewBox="0 0 180 58"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ display: "block", margin: "0 auto" }}
            >
              <defs>
                <linearGradient
                  id={leafGradId}
                  x1="20"
                  y1="10"
                  x2="160"
                  y2="48"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#0f766e" />
                  <stop offset="55%" stopColor="#2dd4bf" />
                  <stop offset="100%" stopColor="#99f6e4" />
                </linearGradient>
              </defs>
              <path
                d="M18 35C62 22 118 22 162 32"
                stroke="#115e59"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <ellipse
                cx="56"
                cy="20"
                rx="11"
                ry="6.5"
                transform="rotate(-24 56 20)"
                fill={`url(#${leafGradId})`}
                fillOpacity="0.86"
              />
              <ellipse
                cx="78"
                cy="37"
                rx="12"
                ry="7"
                transform="rotate(20 78 37)"
                fill={`url(#${leafGradId})`}
                fillOpacity="0.72"
              />
              <ellipse
                cx="104"
                cy="18"
                rx="12"
                ry="7"
                transform="rotate(-14 104 18)"
                fill={`url(#${leafGradId})`}
                fillOpacity="0.9"
              />
              <ellipse
                cx="126"
                cy="37"
                rx="11"
                ry="6.5"
                transform="rotate(22 126 37)"
                fill={`url(#${leafGradId})`}
                fillOpacity="0.75"
              />
            </svg>

            <div
              aria-hidden="true"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "2px 11px",
                borderRadius: "999px",
                background: "linear-gradient(135deg, #0b2d2a 0%, #115e59 100%)",
                color: "#f0fdfa",
                fontSize: "0.56rem",
                fontWeight: 600,
                letterSpacing: "0.04em",
              }}
            >
              Turn the calendar page
            </div>
          </div>

          {/* Miniature Curled Page Corner */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              width: "22px",
              height: "22px",
              background:
                "linear-gradient(315deg, #0b2c28 0%, #0f3b36 47%, #5eead4 50%, #ccfbf1 100%)",
              borderTopLeftRadius: "6px",
            }}
          />
        </section>
      </div>
    </div>
  );
}
