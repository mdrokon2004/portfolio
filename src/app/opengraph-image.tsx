import { ImageResponse } from "next/og";
import { PERSONAL_INFO, SITE_CONFIG } from "@/data/portfolio";

export const runtime = "edge";
export const alt = `${PERSONAL_INFO.fullName} — ${SITE_CONFIG.brand}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #07090F 0%, #151B28 55%, #07090F 100%)",
          color: "#F1F5F9",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "24px",
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#00E5FF",
            }}
          >
            {SITE_CONFIG.brand}
          </div>
          <div
            style={{
              fontSize: "18px",
              color: "#94A3B8",
              border: "1px solid rgba(241,245,249,0.18)",
              borderRadius: "999px",
              padding: "8px 20px",
            }}
          >
            {SITE_CONFIG.concept}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "64px", fontWeight: 700, lineHeight: 1.08 }}>
            {PERSONAL_INFO.fullName}
          </div>
          <div style={{ fontSize: "28px", color: "#CBD5E1" }}>
            {PERSONAL_INFO.title}
          </div>
          <div style={{ fontSize: "24px", color: "#8B5CF6", fontWeight: 600 }}>
            {SITE_CONFIG.tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(241,245,249,0.12)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#94A3B8",
          }}
        >
          <span>{PERSONAL_INFO.university}</span>
          <span>{PERSONAL_INFO.location}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
