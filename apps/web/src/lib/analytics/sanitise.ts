/**
 * Analytics URL and property sanitisation.
 *
 * Ported from Aviatopia so every self-hosted Umami site strips the same
 * parameters. Used by Umami's `data-before-send` hook and the Umami adapter.
 *
 * @module analytics/sanitise
 */

/** Marketing parameters preserved for campaign attribution. */
export const UTM_QUERY_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

/**
 * Query keys that must never reach analytics. Every query parameter outside
 * UTM_QUERY_PARAMS is already dropped; this list documents the dangerous ones.
 */
export const SENSITIVE_QUERY_KEYS = [
  "token",
  "access_token",
  "refresh_token",
  "id_token",
  "code",
  "email",
  "e",
  "secret",
  "preview",
  "preview_secret",
  "draft",
  "key",
  "api_key",
  "apikey",
  "password",
  "passwd",
  "auth",
  "session",
  "sid",
  "user_id",
  "userid",
  "callback",
  "redirect",
  "redirect_uri",
  "state",
] as const;

/** Routes where analytics collection is cancelled entirely. */
export const ANALYTICS_BLOCKED_PATH_PREFIXES = ["/api/auth", "/monitoring", "/__flags"] as const;

/** Only used to parse relative URLs; the origin never leaves this module. */
const PARSE_BASE_ORIGIN = "https://analytics.invalid";

const EMAIL_PATTERN = /@[a-z0-9.-]+\.[a-z]{2,}/i;

export type UmamiSendType = "event" | "pageview";

export interface UmamiBeforeSendPayload {
  url?: string;
  referrer?: string;
  title?: string;
  hostname?: string;
  language?: string;
  website?: string;
  name?: string;
  data?: Record<string, unknown>;
  [key: string]: unknown;
}

export type UmamiBeforeSendHandler = (
  type: UmamiSendType,
  payload: UmamiBeforeSendPayload
) => UmamiBeforeSendPayload | false | null | undefined;

export type UmamiEventData = Record<string, string | number | boolean | null>;

function isBlockedPath(pathname: string): boolean {
  return ANALYTICS_BLOCKED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Sanitise a URL for analytics: keep UTM params, drop fragments and every
 * other query parameter (they may hold tokens or user input). Returns an
 * empty string for blocked routes, which cancels the event.
 */
export function sanitiseAnalyticsUrl(rawUrl: string): string {
  let pathname = rawUrl;
  let query = "";

  try {
    const parsed = new URL(rawUrl, PARSE_BASE_ORIGIN);
    pathname = parsed.pathname;
    query = parsed.search.startsWith("?") ? parsed.search.slice(1) : parsed.search;
  } catch {
    const withoutHash = rawUrl.split("#")[0] ?? rawUrl;
    const [pathPart, queryPart] = withoutHash.split("?");
    pathname = pathPart ?? withoutHash;
    query = queryPart ?? "";
  }

  if (isBlockedPath(pathname)) {
    return "";
  }

  const params = new URLSearchParams(query);
  const preserved = new URLSearchParams();

  for (const key of UTM_QUERY_PARAMS) {
    const value = params.get(key);
    if (value !== null && !EMAIL_PATTERN.test(value)) {
      preserved.set(key, value);
    }
  }

  const search = preserved.toString();
  return `${pathname}${search ? `?${search}` : ""}`;
}

export function sanitiseUmamiBeforeSendPayload(
  payload: UmamiBeforeSendPayload
): UmamiBeforeSendPayload | false {
  if (!payload.url) {
    return payload;
  }

  const sanitisedUrl = sanitiseAnalyticsUrl(payload.url);

  if (!sanitisedUrl) {
    return false;
  }

  if (sanitisedUrl === payload.url) {
    return payload;
  }

  return {
    ...payload,
    url: sanitisedUrl,
  };
}

/** Registered as `window.umamiBeforeSend` and named in `data-before-send`. */
export const umamiBeforeSend: UmamiBeforeSendHandler = (_type, payload) => {
  return sanitiseUmamiBeforeSendPayload(payload);
};

/**
 * Flatten and validate custom-event properties for Umami.
 * Rejects nested objects and email-like strings, and strips undefined values.
 */
export function sanitiseEventProperties(props: Record<string, unknown>): UmamiEventData | null {
  const result: UmamiEventData = {};

  for (const [key, value] of Object.entries(props)) {
    if (value === undefined) {
      continue;
    }

    if (value === null || typeof value === "boolean" || typeof value === "number") {
      result[key] = value;
      continue;
    }

    if (typeof value === "string") {
      if (EMAIL_PATTERN.test(value)) {
        return null;
      }
      result[key] = value;
      continue;
    }

    return null;
  }

  return result;
}
