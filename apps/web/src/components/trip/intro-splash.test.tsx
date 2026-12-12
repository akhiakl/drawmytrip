import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { INTRO_HOLD_MS, IntroSplash, routeDrawStart } from "./intro-splash";

vi.mock("@/components/brand/logo", () => ({ Logo: () => null }));

describe("routeDrawStart", () => {
  it("waits one hold when no splash is showing", () => {
    expect(routeDrawStart(500)).toBe(500 + INTRO_HOLD_MS);
  });

  it("starts when the mounted splash lifts, however late the map mounts", () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(1000);
    const { unmount } = render(
      <IntroSplash title="Grand Tour" eyebrow="5 nights" route="A → B" />,
    );
    // A late map (after the lift) gets a start in the past: it draws at once.
    expect(routeDrawStart(9000)).toBe(1000 + INTRO_HOLD_MS);
    unmount();
    expect(routeDrawStart(9000)).toBe(9000 + INTRO_HOLD_MS);
    now.mockRestore();
  });
});
