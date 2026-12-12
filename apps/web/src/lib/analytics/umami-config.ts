/**
 * Umami configuration helpers shared by the tracker script and the proxy's
 * CSP. Kept free of React so server code can import it.
 *
 * @module analytics/umami-config
 */

/**
 * Umami tracker configuration.
 */
export interface UmamiConfig {
  /** Tracker script URL, e.g. https://analytics.example.com/script.js */
  scriptUrl: string;
  /** Public website UUID from Umami */
  websiteId: string;
  /** Collection origin, only needed when it differs from the script origin */
  hostUrl?: string;
  /** Comma-separated hostnames Umami should count */
  domains?: string;
}

const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * Never load production analytics on a local machine, even when the env vars
 * are present (for example when testing a production build locally).
 */
export function isLocalHostname(hostname: string): boolean {
  return LOCAL_HOSTNAMES.has(hostname);
}

/**
 * True when the tracker script and collection endpoint use different origins.
 */
export function umamiNeedsHostUrl(config: UmamiConfig): boolean {
  if (!config.hostUrl) {
    return false;
  }

  try {
    return new URL(config.scriptUrl).origin !== new URL(config.hostUrl).origin;
  } catch {
    return false;
  }
}

/**
 * Origins the CSP must allow for the tracker script and event collection.
 */
export function getUmamiCspOrigins(
  scriptUrl: string | undefined,
  hostUrl: string | undefined
): string[] {
  const origins = new Set<string>();

  for (const url of [scriptUrl, hostUrl]) {
    if (!url) continue;
    try {
      const { origin, protocol } = new URL(url);
      if (protocol === "https:") origins.add(origin);
    } catch {
      // Invalid URLs are rejected by env validation; nothing to allow.
    }
  }

  return [...origins];
}
