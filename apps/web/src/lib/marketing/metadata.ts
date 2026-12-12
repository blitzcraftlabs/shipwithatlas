import {
  AUTHOR_NAME,
  AUTHOR_SITE_URL,
  SHOWCASE_SITE_URL,
  SITE_NAME,
  SITE_SUPPORTING,
  SITE_TAGLINE,
} from "@/lib/marketing/constants";

import type { Metadata } from "next";

export const SITE_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;

export const OG_IMAGE_ALT = `${SITE_NAME}: ${SITE_TAGLINE}`;

/** Brand colours shared by the generated icons, manifest and social image. */
export const BRAND_COLORS = {
  action: "#2563eb",
  ink: "#111827",
  paper: "#f7f8fa",
  white: "#ffffff",
} as const;

/**
 * Site-wide defaults, set once on the root layout. Pages add their own title,
 * description and canonical path through `pageMetadata`.
 */
export const siteMetadata: Metadata = {
  metadataBase: new URL(SHOWCASE_SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_SUPPORTING,
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR_NAME, url: AUTHOR_SITE_URL }],
  creator: AUTHOR_NAME,
  publisher: AUTHOR_NAME,
  keywords: [
    "Atlas",
    "Next.js",
    "React",
    "TypeScript",
    "frontend architecture",
    "Next.js starter",
    "open source",
    "AI coding agents",
  ],
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    url: "/",
    title: SITE_TITLE,
    description: SITE_SUPPORTING,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_SUPPORTING,
  },
  robots: { index: true, follow: true },
  formatDetection: { email: false, address: false, telephone: false },
};

interface PageMetadataInput {
  /** Page title. The root layout's template appends the site name to it. */
  title: string;
  description: string;
  /** Route path, used for the canonical URL and og:url. */
  path: string;
}

/**
 * Metadata for a public page. Open Graph and Twitter objects replace the
 * layout's rather than merging with it, so they are rebuilt in full here.
 * Social images come from the `opengraph-image` file convention.
 */
export function pageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  const socialTitle = `${title} — ${SITE_NAME}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: path,
      title: socialTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
  };
}
