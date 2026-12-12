import { getUmamiCspOrigins, isLocalHostname, umamiNeedsHostUrl } from "../umami-config";

const base = {
  scriptUrl: "https://analytics.example.com/script.js",
  websiteId: "00000000-0000-0000-0000-000000000000",
};

describe("umamiNeedsHostUrl", () => {
  it("is false without a host URL", () => {
    expect(umamiNeedsHostUrl(base)).toBe(false);
  });

  it("is false when the host shares the script origin", () => {
    expect(umamiNeedsHostUrl({ ...base, hostUrl: "https://analytics.example.com" })).toBe(false);
  });

  it("is true when the collector lives on another origin", () => {
    expect(umamiNeedsHostUrl({ ...base, hostUrl: "https://collect.example.com" })).toBe(true);
  });

  it("is false for unparseable URLs", () => {
    expect(umamiNeedsHostUrl({ ...base, hostUrl: "not a url" })).toBe(false);
  });
});

describe("getUmamiCspOrigins", () => {
  it("returns nothing when Umami is not configured", () => {
    expect(getUmamiCspOrigins(undefined, undefined)).toEqual([]);
  });

  it("dedupes the script and host origins", () => {
    expect(
      getUmamiCspOrigins("https://analytics.example.com/script.js", "https://analytics.example.com")
    ).toEqual(["https://analytics.example.com"]);
  });

  it("returns both origins when they differ", () => {
    expect(
      getUmamiCspOrigins("https://cdn.example.com/script.js", "https://collect.example.com/")
    ).toEqual(["https://cdn.example.com", "https://collect.example.com"]);
  });

  it("never allows non-HTTPS or invalid origins", () => {
    expect(getUmamiCspOrigins("http://analytics.example.com/script.js", "nope")).toEqual([]);
  });
});

describe("isLocalHostname", () => {
  it.each(["localhost", "127.0.0.1", "[::1]"])("treats %s as local", (host) => {
    expect(isLocalHostname(host)).toBe(true);
  });

  it("does not treat the production host as local", () => {
    expect(isLocalHostname("shipwithatlas.com")).toBe(false);
  });
});
