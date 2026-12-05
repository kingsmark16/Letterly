import React from "react";

export function AnniversaryKeepsakeThumbnail({
  id,
  letterTitle,
}: {
  id: string;
  letterTitle?: string;
}): React.JSX.Element {
  const title = letterTitle?.trim() || "Every chapter written with you";
  const headingId = `${id}-heading`;
  const silkGradId = `${id}-silkGrad`;
  const silverGradId = `${id}-silverGrad`;
  const haloGradId = `${id}-haloGrad`;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "8px 12px",
        background:
          "radial-gradient(circle at 50% 24%, rgba(125, 211, 252, 0.2), rgba(59, 130, 246, 0.1) 46%, transparent 74%), linear-gradient(165deg, #070b1a 0%, #0f1938 52%, #080d20 100%)",
        color: "#f1f5f9",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <section
        aria-labelledby={headingId}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "340px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: "5px",
          padding: "10px 14px 8px",
          borderRadius: "16px",
          background:
            "radial-gradient(ellipse at 50% 18%, rgba(147, 197, 253, 0.16) 0%, transparent 64%), linear-gradient(180deg, rgba(16, 26, 56, 0.96) 0%, rgba(10, 16, 36, 0.98) 100%)",
          border: "1px solid rgba(203, 213, 225, 0.34)",
          boxShadow:
            "0 14px 36px rgba(4, 8, 22, 0.68), 0 0 0 1px rgba(186, 230, 253, 0.1), inset 0 1px 0 rgba(241, 245, 249, 0.22)",
          boxSizing: "border-box",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "4px",
            border: "1px solid rgba(186, 230, 253, 0.18)",
            borderRadius: "12px",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "5px",
            padding: "2px 10px",
            borderRadius: "999px",
            background: "rgba(125, 211, 252, 0.12)",
            border: "1px solid rgba(186, 230, 253, 0.32)",
            color: "#bae6fd",
            fontSize: "0.58rem",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          <span>Moonlit Silver · Keepsake</span>
        </div>

        <h2
          id={headingId}
          style={{
            margin: "0",
            color: "#f8fafc",
            fontFamily: "var(--font-display, serif)",
            fontSize: "1.1rem",
            fontWeight: 600,
            lineHeight: 1.15,
            letterSpacing: "-0.01em",
            textAlign: "center",
            maxWidth: "100%",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </h2>

        {/* Centered Ice-Blue Silk Ribbon & Twin Silver Rings Emblem */}
        <div
          aria-hidden="true"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            width: "100%",
          }}
        >
          <svg
            width="124"
            height="72"
            viewBox="0 0 160 92"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ display: "block", margin: "0 auto" }}
          >
            <defs>
              <linearGradient
                id={silkGradId}
                x1="14"
                y1="26"
                x2="146"
                y2="62"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#1d4ed8" />
                <stop offset="32%" stopColor="#60a5fa" />
                <stop offset="50%" stopColor="#e0f2fe" />
                <stop offset="70%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>
              <linearGradient
                id={silverGradId}
                x1="56"
                y1="24"
                x2="104"
                y2="68"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="50%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#93c5fd" />
              </linearGradient>
              <radialGradient id={haloGradId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Horizontal silk ribbon band */}
            <rect
              x="8"
              y="40"
              width="144"
              height="10"
              rx="5"
              fill={`url(#${silkGradId})`}
              opacity="0.72"
            />

            {/* Moonlight center halo */}
            <circle cx="80" cy="45" r="32" fill={`url(#${haloGradId})`} />

            {/* Silk ribbon tails */}
            <path
              d="M76 48L50 82L61 78L66 86L79 52Z"
              fill={`url(#${silkGradId})`}
              opacity="0.9"
            />
            <path
              d="M84 48L110 82L99 78L94 86L81 52Z"
              fill={`url(#${silkGradId})`}
              opacity="0.9"
            />

            {/* Left & Right silk bow loops */}
            <path
              d="M76 44C60 22 28 20 20 35C13 48 26 60 47 56C60 53 70 49 76 46Z"
              fill={`url(#${silkGradId})`}
              stroke="#e0f2fe"
              strokeOpacity="0.65"
              strokeWidth="1"
            />
            <path
              d="M84 44C100 22 132 20 140 35C147 48 134 60 113 56C100 53 90 49 84 46Z"
              fill={`url(#${silkGradId})`}
              stroke="#e0f2fe"
              strokeOpacity="0.65"
              strokeWidth="1"
            />

            {/* Central Platinum Clasp with Intertwined Rings */}
            <circle
              cx="80"
              cy="45"
              r="15"
              fill="#0d1530"
              stroke={`url(#${silverGradId})`}
              strokeWidth="1.6"
            />
            <circle
              cx="76.5"
              cy="45"
              r="5.2"
              stroke="#e2e8f0"
              strokeWidth="1.3"
            />
            <circle
              cx="83.5"
              cy="45"
              r="5.2"
              stroke="#7dd3fc"
              strokeWidth="1.3"
            />

            {/* Subtle Silver Stars */}
            <path
              d="M28 16L29.2 19.8L33 21L29.2 22.2L28 26L26.8 22.2L23 21L26.8 19.8L28 16Z"
              fill="#bae6fd"
              opacity="0.85"
            />
            <path
              d="M132 14L133 17L136 18L133 19L132 22L131 19L128 18L131 17L132 14Z"
              fill="#e2e8f0"
              opacity="0.85"
            />
          </svg>
        </div>

        <div
          aria-hidden="true"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2px 10px",
            borderRadius: "999px",
            background: "rgba(147, 197, 253, 0.14)",
            border: "1px solid rgba(186, 230, 253, 0.34)",
            color: "#e0f2fe",
            fontSize: "0.58rem",
            fontWeight: 600,
            letterSpacing: "0.04em",
          }}
        >
          Untie the silk ribbon
        </div>
      </section>
    </div>
  );
}
