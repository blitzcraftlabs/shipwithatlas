import "../atlas-marketing.css";
import "../atlas-blueprint.css";
import "../atlas-blueprint-consulting.css";

import { cn } from "@atlas/ui";

import {
  ConsultingContactSection,
  ConsultingHelpSection,
  ConsultingHero,
  ConsultingProcessSection,
  ConsultingReferenceSection,
} from "@/components/consulting/consulting-sections";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { MarketingTheme } from "@/components/marketing/marketing-theme";
import { AUTHOR_NAME, CONSULTING_PATH } from "@/lib/marketing/constants";
import { BLUEPRINT_FONT_CLASS_NAME } from "@/lib/marketing/fonts";
import { pageMetadata } from "@/lib/marketing/metadata";

import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({
  title: "Frontend consulting",
  description: `${AUTHOR_NAME} helps product teams design, repair, and scale frontend architecture with the same principles behind Atlas.`,
  path: CONSULTING_PATH,
});

export default function ConsultingPage() {
  return (
    <MarketingTheme>
      <div
        className={cn(
          "atlas-marketing min-h-svh overflow-x-clip",
          BLUEPRINT_FONT_CLASS_NAME
        )}
      >
        <MarketingHeader />
        <main>
          <ConsultingHero />
          <ConsultingHelpSection />
          <ConsultingProcessSection />
          <ConsultingReferenceSection />
          <ConsultingContactSection />
        </main>
        <MarketingFooter />
      </div>
    </MarketingTheme>
  );
}
