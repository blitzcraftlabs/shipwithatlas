import { SHOWCASE_SITE_URL } from "@/lib/marketing/constants";

import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/__flags", "/monitoring"],
    },
    sitemap: new URL("/sitemap.xml", SHOWCASE_SITE_URL).toString(),
    host: SHOWCASE_SITE_URL,
  };
}
