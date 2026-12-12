import { SITE_NAME, SITE_SUPPORTING } from "@/lib/marketing/constants";
import { BRAND_COLORS, SITE_TITLE } from "@/lib/marketing/metadata";

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_TITLE,
    short_name: SITE_NAME,
    description: SITE_SUPPORTING,
    start_url: "/",
    display: "browser",
    background_color: BRAND_COLORS.paper,
    theme_color: BRAND_COLORS.action,
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon.png", type: "image/png", sizes: "180x180" },
    ],
  };
}
