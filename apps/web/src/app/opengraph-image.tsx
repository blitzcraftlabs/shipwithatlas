import { SITE_TAGLINE } from "@/lib/marketing/constants";
import { OG_IMAGE_ALT } from "@/lib/marketing/metadata";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/marketing/og-image";

export const alt = OG_IMAGE_ALT;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function OpengraphImage() {
  return renderOgImage(SITE_TAGLINE);
}
