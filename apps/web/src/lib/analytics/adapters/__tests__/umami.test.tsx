/** @jest-environment jsdom */

import { render } from "@testing-library/react";

import { createUmamiAdapter, UmamiScript } from "../umami";

jest.mock("next/script", () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => <script data-testid="umami" {...props} />,
}));

const config = {
  scriptUrl: "https://analytics.example.com/script.js",
  websiteId: "00000000-0000-0000-0000-000000000000",
  domains: "shipwithatlas.com",
};

describe("createUmamiAdapter", () => {
  afterEach(() => {
    delete window.umami;
  });

  it("sends sanitised custom events and drops Atlas noise props", () => {
    const track = jest.fn();
    window.umami = { track };

    createUmamiAdapter().track("ui.button_click", {
      buttonId: "hero-cta",
      label: "Get started",
      correlationId: "abc",
      timestamp: 1,
    } as never);

    expect(track).toHaveBeenCalledWith("ui.button_click", {
      buttonId: "hero-cta",
      label: "Get started",
    });
  });

  it("drops events whose properties are not flat and safe", () => {
    const track = jest.fn();
    window.umami = { track };

    createUmamiAdapter().track("feature.used", { feature: "x", metadata: { nested: true } });

    expect(track).not.toHaveBeenCalled();
  });

  it("does nothing when the tracker has not loaded", () => {
    expect(() =>
      createUmamiAdapter().track("feature.enabled", { feature: "dark-mode" })
    ).not.toThrow();
  });

  it("never identifies users", () => {
    const track = jest.fn();
    window.umami = { track };

    createUmamiAdapter().identify("user_1", { email: "user@example.com" });

    expect(track).not.toHaveBeenCalled();
  });
});

describe("UmamiScript", () => {
  afterEach(() => {
    delete window.umamiBeforeSend;
  });

  it("does not load on localhost", () => {
    // jsdom runs on http://localhost
    const { queryByTestId } = render(<UmamiScript config={config} />);

    expect(queryByTestId("umami")).toBeNull();
    expect(window.umamiBeforeSend).toBeUndefined();
  });
});
