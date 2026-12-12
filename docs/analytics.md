# shipwithatlas analytics

shipwithatlas.com uses our self-hosted [Umami](https://umami.is/) instance for cookie-free page
views and custom events. The setup is the same one Aviatopia uses: the same env variables, tracker
attributes, URL sanitisation, privacy rules and CSP handling.

Application code tracks events through `analytics.track()` from `@/lib/analytics`. Never call
`window.umami` directly.

## How it is wired

```
AnalyticsProvider (src/providers/analytics-provider.tsx)
      |
      +--> <UmamiScript />     page views, automatic (incl. client-side navigation)
      +--> createUmamiAdapter  custom events from analytics.track()
```

| Module                                 | Purpose                                                  |
| -------------------------------------- | -------------------------------------------------------- |
| `src/lib/analytics/adapters/umami.tsx` | Tracker `<Script />` and the Atlas analytics adapter     |
| `src/lib/analytics/umami-config.ts`    | Host URL, localhost and CSP origin helpers (server-safe) |
| `src/lib/analytics/sanitise.ts`        | URL and property sanitisation, `umamiBeforeSend`         |
| `src/proxy.ts`                         | Adds the Umami origins to `script-src` and `connect-src` |

Umami records SPA page views by itself. Do not add a `usePathname()` effect that calls
`umami.track()` on navigation.

## Environment variables

Set these on the Vercel project (Production). Paths are relative to `apps/web`.

```env
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://analytics.example.com/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=00000000-0000-0000-0000-000000000000
NEXT_PUBLIC_UMAMI_DOMAINS=shipwithatlas.com,www.shipwithatlas.com
# Only when the collector origin differs from the script origin:
NEXT_PUBLIC_UMAMI_HOST_URL=https://analytics.example.com
```

| Variable                       | Required    | Notes                                   |
| ------------------------------ | ----------- | --------------------------------------- |
| `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | Yes         | Tracker script URL                      |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Yes         | Public website UUID from Umami          |
| `NEXT_PUBLIC_UMAMI_DOMAINS`    | Recommended | Restricts counting to production hosts  |
| `NEXT_PUBLIC_UMAMI_HOST_URL`   | No          | Only when script and API origins differ |
| `NEXT_PUBLIC_ANALYTICS_DEBUG`  | No          | Logs analytics calls to the console     |

These are `NEXT_PUBLIC_` values, inlined at build time, so redeploy after changing them. Never
expose Umami admin credentials, API tokens or database secrets to the browser.

### Preview deployments

Do not point preview traffic at the production website unless you mean to. Either leave the Umami
variables off Preview or give Preview its own `NEXT_PUBLIC_UMAMI_WEBSITE_ID`. `data-domains` also
stops preview hostnames being counted on the production website.

### Local development

Umami does not load when the app environment is `development`, or when the browser hostname is
`localhost`, `127.0.0.1` or `[::1]`.

## Consent

Umami sets no cookies and stores no user identifiers, so it loads without analytics consent, as on
Aviatopia. The adapter ignores `setConsent()` and `identify()`. If PostHog or GA are also
configured, Atlas fans events out through `MultiAnalytics`, which holds back every adapter's custom
events (Umami included) until consent is granted. Page views are not affected.

## CSP

When `CSP_MODE` is `report-only` or `enforce`, the proxy adds the HTTPS origins of
`NEXT_PUBLIC_UMAMI_SCRIPT_URL` and `NEXT_PUBLIC_UMAMI_HOST_URL` to `script-src` and `connect-src`.
There is no need to repeat them in `CSP_SCRIPT_SRC` or `CSP_CONNECT_SRC`. The tracker script also
carries the request nonce.

## URL sanitisation

`window.umamiBeforeSend` (via `data-before-send`) runs every payload through `sanitise.ts`:

- **Kept:** `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`
- **Removed:** every other query parameter, including `token`, `code`, `email`, `key`, `secret`,
  `preview`, `state` and `session`. UTM values that look like email addresses are removed too.
- **Cancelled:** `/api/auth/*`, `/monitoring`, `/__flags`
- **Fragments:** dropped

## Privacy rules

Never send email addresses, names, user IDs, tokens or IP addresses in event properties, nor raw
search queries, arbitrary DOM text or other high-cardinality values. The adapter rejects nested
objects and email-like strings, and strips Atlas's per-event `correlationId` and `timestamp`.

Intentionally disabled: session replay, heatmaps, `umami.identify()`, distinct user IDs and
`data-performance`.
