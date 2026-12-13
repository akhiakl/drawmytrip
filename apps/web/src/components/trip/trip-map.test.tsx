import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { makeTrip } from "@/test/fixtures/trip";

import { TripMap } from "./trip-map";

const mocks = vi.hoisted(() => ({ idle: true, engaged: false }));
vi.mock("@/hooks/use-page-idle", () => ({ usePageIdle: () => mocks.idle }));
vi.mock("@/hooks/use-first-interaction", () => ({
  useFirstInteraction: () => mocks.engaged,
}));
// The live map stands in as a button that reports its first paint.
vi.mock("next/dynamic", () => ({
  default: () =>
    function LiveMap({ onReady }: { readonly onReady?: () => void }) {
      return <button onClick={onReady}>live map</button>;
    },
}));

afterEach(() => {
  mocks.idle = true;
  mocks.engaged = false;
  vi.useRealTimers();
});

const props = { trip: makeTrip(), selectedIndex: null, onCitySelect: vi.fn() };

describe("TripMap", () => {
  it("starts the live map once the page is idle", () => {
    render(<TripMap {...props} />);
    expect(screen.getByRole("button", { name: "live map" })).toBeInTheDocument();
  });

  it("shows the still and holds the live map until the first interaction", () => {
    render(<TripMap {...props} still={<p>map still</p>} />);
    expect(screen.getByText("map still")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "live map" })).toBeNull();
  });

  it("fades the still out once the live map has painted beneath it", async () => {
    mocks.engaged = true;
    const onReady = vi.fn();
    render(<TripMap {...props} still={<p>map still</p>} onReady={onReady} />);
    expect(screen.getByText("map still")).toBeInTheDocument();

    vi.useFakeTimers();
    act(() => screen.getByRole("button", { name: "live map" }).click());
    expect(onReady).toHaveBeenCalledOnce();
    await act(() => vi.runAllTimersAsync());
    expect(screen.queryByText("map still")).toBeNull();
  });
});
