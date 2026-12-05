import React from "react";

export function PressedNoteThumbnail({
  id,
  letterTitle,
}: {
  id: string;
  letterTitle?: string;
}): React.JSX.Element {
  const title = letterTitle?.trim() || "Thank you for being here";
  const headingId = `${id}-heading`;
  const sprigGradId = `${id}-sprigGrad`;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "10px 12px 8px",
        background:
          "radial-gradient(circle at 50% 18%, rgba(74, 107, 92, 0.14), transparent 60%), linear-gradient(168deg, #f7f4ee 0%, #efece4 54%, #e5e1d5 100%)",
        color: "#192e25",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <section
        aria-labelledby={headingId}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "332px",
          margin: "0 auto",
          borderRadius: "14px",
          background: "linear-gradient(180deg, #3e5e4f 0%, #294237 100%)",
          border: "1px solid rgba(33, 57, 46, 0.28)",
          boxShadow: "0 12px 30px rgba(25, 46, 37, 0.2)",
          padding: "8px 8px 0",
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        {/* Tucked Cotton Card */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: "3px",
            padding: "8px 12px 18px",
            borderRadius: "10px 10px 4px 4px",
            background: "linear-gradient(180deg, #fdfcfa 0%, #f8f5ef 100%)",
            border: "1px solid #ced9d1",
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "1.5px 9px",
              borderRadius: "999px",
              background: "#ebf2ed",
              border: "1px solid #ced9d1",
              color: "#2b5342",
              fontSize: "0.54rem",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            Sunlit Sage · Thank You
          </span>

          <h2
            id={headingId}
            style={{
              margin: "1px 0 0",
              color: "#192e25",
              fontFamily: "var(--font-display, serif)",
              fontSize: "1.02rem",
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

          {/* Pressed Botanical Sprig */}
          <svg
            aria-hidden="true"
            width="128"
            height="34"
            viewBox="0 0 180 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ display: "block", margin: "0 auto" }}
          >
            <defs>
              <linearGradient
                id={sprigGradId}
                x1="24"
                y1="10"
                x2="156"
                y2="38"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#2b5342" />
                <stop offset="55%" stopColor="#58816c" />
                <stop offset="100%" stopColor="#8aa998" />
              </linearGradient>
            </defs>
            <path
              d="M22 28C66 18 114 18 158 26"
              stroke="#2b5342"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <ellipse
              cx="58"
              cy="16"
              rx="10"
              ry="5.5"
              transform="rotate(-22 58 16)"
              fill={`url(#${sprigGradId})`}
              fillOpacity="0.86"
            />
            <ellipse
              cx="80"
              cy="31"
              rx="11"
              ry="6"
              transform="rotate(20 80 31)"
              fill={`url(#${sprigGradId})`}
              fillOpacity="0.72"
            />
            <ellipse
              cx="106"
              cy="15"
              rx="11"
              ry="6"
              transform="rotate(-14 106 15)"
              fill={`url(#${sprigGradId})`}
              fillOpacity="0.9"
            />
            <ellipse
              cx="128"
              cy="31"
              rx="10"
              ry="5.5"
              transform="rotate(22 128 31)"
              fill={`url(#${sprigGradId})`}
              fillOpacity="0.75"
            />
          </svg>
        </div>

        {/* Sage Pocket Front & Wax Seal */}
        <div
          aria-hidden="true"
          style={{
            position: "relative",
            zIndex: 2,
            marginTop: "-10px",
            marginInline: "-8px",
            padding: "16px 12px 9px",
            background: "linear-gradient(180deg, #355346 0%, #22372e 100%)",
            borderTop: "1px solid rgba(250, 248, 244, 0.25)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <div
            style={{
              width: "28px",
              height: "28px",
              marginTop: "-30px",
              borderRadius: "999px",
              border: "1.5px solid rgba(232, 239, 233, 0.78)",
              background:
                "radial-gradient(circle at 35% 30%, #406454 0%, #21392e 100%)",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 4px 10px rgba(14, 28, 22, 0.35)",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
              <path
                d="M5 15C7.2 11.2 10 8 15 5"
                stroke="#faf8f4"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <ellipse
                cx="8.5"
                cy="9.5"
                rx="3"
                ry="1.7"
                transform="rotate(-36 8.5 9.5)"
                fill="#faf8f4"
              />
              <ellipse
                cx="12"
                cy="11.5"
                rx="3"
                ry="1.7"
                transform="rotate(24 12 11.5)"
                fill="#faf8f4"
              />
            </svg>
          </div>

          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "2px 11px",
              borderRadius: "999px",
              background: "#faf8f4",
              color: "#192e25",
              fontSize: "0.56rem",
              fontWeight: 700,
              letterSpacing: "0.04em",
            }}
          >
            Break the seal &amp; open
          </span>
        </div>
      </section>
    </div>
  );
}
