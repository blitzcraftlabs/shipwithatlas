/**
 * Umami Adapter
 *
 * Self-hosted, cookie-free analytics. Matches the Aviatopia setup: the
 * tracker records page views on its own (including History API navigations),
 * sanitises every URL through `window.umamiBeforeSend`, honours Do Not Track,
 * and only counts the hostnames in NEXT_PUBLIC_UMAMI_DOMAINS.
 *
 * Umami sets no cookies and stores no user identifiers, so it does not wait
 * for analytics consent. `identify()` is intentionally a no-op.
 *
 * @module analytics/adapters/umami
 *
 * @example
 * ```typescript
 * import { createUmamiAdapter, UmamiScript } from "@/lib/analytics/adapters/umami";
 *
 * <UmamiScript config={{ scriptUrl, websiteId, domains }} nonce={nonce} />
 * const adapter = createUmamiAdapter();
 * ```
 */

"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

import { sanitiseEventProperties, umamiBeforeSend } from "../sanitise";
import { isLocalHostname, umamiNeedsHostUrl } from "../umami-config";

import type { UmamiBeforeSendHandler, UmamiEventData } from "../sanitise";
import type {
  Analytics,
  AnalyticsEventMap,
  AnalyticsEventName,
  PageProps,
  UserTraits,
} from "../types";
import type { UmamiConfig } from "../umami-config";

declare global {
  interface Window {
    umami?: {
      track: (eventName: string, data?: UmamiEventData) => void;
    };
    umamiBeforeSend?: UmamiBeforeSendHandler;
  }
}

/** Atlas common props that are per-event noise in Umami reports. */
const HIGH_CARDINALITY_PROPS = ["correlationId", "timestamp"] as const;

/**
 * Self-hosted Umami tracker. Render once; Umami handles SPA page views, so
 * never call `umami.track()` on navigation.
 */
export function UmamiScript({ config, nonce }: { config: UmamiConfig; nonce?: string }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isLocalHostname(window.location.hostname)) {
      return;
    }

    window.umamiBeforeSend = umamiBeforeSend;
    setReady(true);
  }, []);

  if (!ready) {
    return null;
  }

  return (
    <Script
      id="umami-tracker"
      src={config.scriptUrl}
      data-website-id={config.websiteId}
      {...(config.domains ? { "data-domains": config.domains } : {})}
      {...(umamiNeedsHostUrl(config) ? { "data-host-url": config.hostUrl } : {})}
      data-do-not-track="true"
      data-before-send="umamiBeforeSend"
      strategy="afterInteractive"
      nonce={nonce}
    />
  );
}

/**
 * Umami adapter for custom events.
 */
class UmamiAdapter implements Analytics {
  private debug: boolean;

  constructor(config: { debug?: boolean } = {}) {
    this.debug = config.debug ?? false;
  }

  track<E extends AnalyticsEventName>(event: E, props: AnalyticsEventMap[E]): void {
    if (typeof window === "undefined") return;

    const umami = window.umami;
    if (!umami?.track) {
      this.log("umami unavailable, event dropped", event);
      return;
    }

    const flat: Record<string, unknown> = { ...(props as Record<string, unknown>) };
    for (const key of HIGH_CARDINALITY_PROPS) {
      delete flat[key];
    }

    const data = sanitiseEventProperties(flat);
    if (!data) {
      this.log("umami rejected event properties", event);
      return;
    }

    try {
      umami.track(event, data);
    } catch {
      // Analytics must never break the app.
    }
  }

  /** Page views are recorded automatically by the tracker script. */
  page(name?: string, _props?: PageProps): void {
    this.log("page views are automatic, page() ignored", name ?? "page");
  }

  /** Disabled on purpose: no persistent user identifiers in Umami. */
  identify(_userId: string, _traits?: UserTraits): void {
    this.log("identify() is disabled for Umami", "identify");
  }

  /** No client-side identity to clear. */
  reset(): void {
    this.log("nothing to reset", "reset");
  }

  /** Cookie-free and identifier-free, so consent does not change behaviour. */
  setConsent(granted: boolean): void {
    this.log(`consent ${granted ? "granted" : "denied"}, Umami unaffected`, "setConsent");
  }

  isEnabled(): boolean {
    return typeof window !== "undefined" && Boolean(window.umami);
  }

  private log(message: string, event: string): void {
    if (this.debug) {
      // eslint-disable-next-line no-console
      console.debug(`[analytics] ${message}`, { event });
    }
  }
}

export function createUmamiAdapter(config: { debug?: boolean } = {}): Analytics {
  return new UmamiAdapter(config);
}
