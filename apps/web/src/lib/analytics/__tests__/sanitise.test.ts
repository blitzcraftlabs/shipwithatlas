/** @jest-environment jsdom */

import {
  sanitiseAnalyticsUrl,
  sanitiseEventProperties,
  sanitiseUmamiBeforeSendPayload,
  umamiBeforeSend,
} from "../sanitise";

describe("sanitiseAnalyticsUrl", () => {
  it("preserves UTM parameters and drops everything else", () => {
    expect(
      sanitiseAnalyticsUrl(
        "/consulting?utm_source=newsletter&utm_medium=email&utm_campaign=spring&foo=bar"
      )
    ).toBe("/consulting?utm_source=newsletter&utm_medium=email&utm_campaign=spring");
  });

  it("removes sensitive query parameters", () => {
    expect(sanitiseAnalyticsUrl("/consulting?token=abc&code=xyz")).toBe("/consulting");
  });

  it("drops UTM values that look like email addresses", () => {
    expect(sanitiseAnalyticsUrl("/?utm_source=user@example.com")).toBe("/");
  });

  it("returns an empty string for blocked paths", () => {
    expect(sanitiseAnalyticsUrl("/api/auth/google/callback?state=1")).toBe("");
    expect(sanitiseAnalyticsUrl("/monitoring?o=1")).toBe("");
    expect(sanitiseAnalyticsUrl("/__flags")).toBe("");
  });

  it("does not block paths that only share a prefix", () => {
    expect(sanitiseAnalyticsUrl("/monitoring-guide")).toBe("/monitoring-guide");
  });

  it("drops URL fragments", () => {
    expect(sanitiseAnalyticsUrl("/consulting#contact")).toBe("/consulting");
  });

  it("reduces absolute URLs to path and UTM params", () => {
    expect(sanitiseAnalyticsUrl("https://shipwithatlas.com/consulting?utm_term=x&e=1")).toBe(
      "/consulting?utm_term=x"
    );
  });
});

describe("sanitiseUmamiBeforeSendPayload", () => {
  it("cancels tracking for blocked routes", () => {
    expect(sanitiseUmamiBeforeSendPayload({ url: "/api/auth/google/callback" })).toBe(false);
  });

  it("returns a sanitised payload for public routes", () => {
    expect(
      sanitiseUmamiBeforeSendPayload({
        url: "/consulting?utm_source=test&email=user@example.com",
        title: "Consulting",
      })
    ).toEqual({ url: "/consulting?utm_source=test", title: "Consulting" });
  });

  it("passes payloads without a URL through unchanged", () => {
    const payload = { name: "cta.click" };
    expect(sanitiseUmamiBeforeSendPayload(payload)).toBe(payload);
  });
});

describe("umamiBeforeSend", () => {
  it("delegates to sanitiseUmamiBeforeSendPayload", () => {
    expect(umamiBeforeSend("pageview", { url: "/consulting?preview=1" })).toEqual({
      url: "/consulting",
    });
  });
});

describe("sanitiseEventProperties", () => {
  it("removes undefined values", () => {
    expect(sanitiseEventProperties({ section: "faq", label: undefined })).toEqual({
      section: "faq",
    });
  });

  it("rejects nested objects", () => {
    expect(sanitiseEventProperties({ section: { nested: true } })).toBeNull();
  });

  it("rejects email-like strings", () => {
    expect(sanitiseEventProperties({ section: "user@example.com" })).toBeNull();
  });
});
