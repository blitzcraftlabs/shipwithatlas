import { ImageResponse } from "next/og";

import { SITE_NAME } from "@/lib/marketing/constants";
import { BRAND_COLORS } from "@/lib/marketing/metadata";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

export const OG_IMAGE_CONTENT_TYPE = "image/png";

/** Shared social card: logo, a headline, and the site URL on the blueprint grid. */
export function renderOgImage(title: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: BRAND_COLORS.paper,
          color: BRAND_COLORS.ink,
          backgroundImage: `linear-gradient(${BRAND_COLORS.ink}10 1px, transparent 1px), linear-gradient(90deg, ${BRAND_COLORS.ink}10 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="72" height="72" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill={BRAND_COLORS.action} />
            <path d="M16 5v22M5 16h22" stroke={BRAND_COLORS.white} strokeWidth="2.4" />
            <rect
              x="11.2"
              y="11.2"
              width="9.6"
              height="9.6"
              fill={BRAND_COLORS.action}
              stroke={BRAND_COLORS.white}
              strokeWidth="2.4"
            />
          </svg>
          <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: -1 }}>{SITE_NAME}</div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 76,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: -2,
            maxWidth: 960,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30 }}>
          <div style={{ width: 16, height: 16, background: BRAND_COLORS.action }} />
          <div style={{ color: BRAND_COLORS.action }}>shipwithatlas.com</div>
          <div style={{ color: `${BRAND_COLORS.ink}99` }}>· Open-source Next.js foundation</div>
        </div>
      </div>
    ),
    OG_IMAGE_SIZE
  );
}
