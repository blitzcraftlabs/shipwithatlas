import { SITE_NAME } from "@/lib/marketing/constants";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/marketing/og-image";

const TITLE = "Frontend architecture consulting";

export const alt = `${TITLE} — ${SITE_NAME}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function ConsultingOpengraphImage() {
  return renderOgImage(TITLE);
}
