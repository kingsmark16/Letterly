import React from "react";

export function GoldenTributeThumbnail({
  id,
  letterTitle,
}: {
  id: string;
  letterTitle?: string;
}): React.JSX.Element {
  const title = letterTitle?.trim() || "How much you truly mean to us";
  const headingId = `${id}-heading`;
  const brassGradId = `${id}-brassGrad`;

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
          "radial-gradient(circle at 50% 18%, rgba(182, 128, 46, 0.16), transparent 60%), linear-gradient(168deg, #faf6ee 0%, #f2ebdc 54%, #e8dfcc 100%)",
        color: "#23170b",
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
          background: "linear-gradient(180deg, #3b2a1a 0%, #24180d 100%)",
          border: "1px solid rgba(35, 23, 11, 0.34)",
          boxShadow: "0 12px 30px rgba(35, 23, 11, 0.22)",
          padding: "8px 8px 0 14px",
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        {/* Left Spine Accent */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "0 auto 0 0",
            width: "7px",
            background: "linear-gradient(180deg, #24180d 0%, #160e07 100%)",
            borderRight: "1px solid rgba(229, 186, 115, 0.34)",
          }}
        />

        {/* Inset Ivory Bookplate */}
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
            background: "linear-gradient(180deg, #fffdfa 0%, #faf3e3 100%)",
            border: "1px solid #dccaa8",
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "1.5px 9px",
              borderRadius: "999px",
              background: "#f7eedb",
              border: "1px solid #dccaa8",
              color: "#784b11",
              fontSize: "0.54rem",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            Gilded Amber · Appreciation
          </span>

          <h2
            id={headingId}
            style={{
              margin: "1px 0 0",
              color: "#23170b",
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

          {/* Gilded Diamond & Wheat Filigree */}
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
                id={brassGradId}
                x1="24"
                y1="10"
                x2="156"
                y2="38"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#784b11" />
                <stop offset="55%" stopColor="#b6802e" />
                <stop offset="100%" stopColor="#d6aa62" />
              </linearGradient>
            </defs>
            <path
              d="M20 24H72M108 24H160"
              stroke="#784b11"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <polygon
              points="90,12 99,24 90,36 81,24"
              fill={`url(#${brassGradId})`}
              fillOpacity="0.22"
              stroke="#784b11"
              strokeWidth="1.3"
            />
            <circle cx="90" cy="24" r="3" fill="#784b11" />
          </svg>
        </div>

        {/* Espresso Folio Band & Brass Bookmark Clasp */}
        <div
          aria-hidden="true"
          style={{
            position: "relative",
            zIndex: 2,
            marginTop: "-10px",
            marginRight: "-8px",
            marginLeft: "-7px",
            padding: "16px 12px 9px",
            background: "linear-gradient(180deg, #352516 0%, #21160c 100%)",
            borderTop: "1px solid rgba(247, 231, 200, 0.28)",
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
              border: "1.5px solid rgba(247, 231, 200, 0.82)",
              background:
                "radial-gradient(circle at 35% 30%, #9e6a1e 0%, #5c390b 100%)",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 4px 10px rgba(22, 14, 7, 0.4)",
            }}
          >
            <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
              <path
                d="M6 3.8H14V16.2L10 13.3L6 16.2V3.8Z"
                stroke="#fffdfa"
                strokeWidth="1.6"
                strokeLinejoin="round"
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
              background: "#faf6ee",
              color: "#23170b",
              fontSize: "0.56rem",
              fontWeight: 700,
              letterSpacing: "0.04em",
            }}
          >
            Unclasp &amp; open folio
          </span>
        </div>
      </section>
    </div>
  );
}
