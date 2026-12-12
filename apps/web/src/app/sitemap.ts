import { CONSULTING_PATH, HOME_PATH, SHOWCASE_SITE_URL } from "@/lib/marketing/constants";

import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: new URL(HOME_PATH, SHOWCASE_SITE_URL).toString(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: new URL(CONSULTING_PATH, SHOWCASE_SITE_URL).toString(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
