import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

async function load() {
  vi.resetModules();
  return import("./use-first-interaction");
}

describe("useFirstInteraction", () => {
  it("turns true on the first tap, and stays true for later mounts", async () => {
    const { useFirstInteraction } = await load();
    const { result } = renderHook(() => useFirstInteraction());
    expect(result.current).toBe(false);

    act(() => {
      window.dispatchEvent(new Event("pointerdown"));
    });
    expect(result.current).toBe(true);

    const later = renderHook(() => useFirstInteraction());
    expect(later.result.current).toBe(true);
  });

  it.each(["keydown", "wheel", "touchstart"])("counts a %s", async (type) => {
    const { useFirstInteraction } = await load();
    const { result } = renderHook(() => useFirstInteraction());
    act(() => {
      window.dispatchEvent(new Event(type));
    });
    expect(result.current).toBe(true);
  });

  it("counts a tap that landed before hydration", async () => {
    vi.stubGlobal("navigator", {
      ...navigator,
      userActivation: { hasBeenActive: true, isActive: false },
    });
    const { useFirstInteraction } = await load();
    const { result } = renderHook(() => useFirstInteraction());
    expect(result.current).toBe(true);
    vi.unstubAllGlobals();
  });

  it("stops listening after the first interaction", async () => {
    const remove = vi.spyOn(window, "removeEventListener");
    const { useFirstInteraction } = await load();
    renderHook(() => useFirstInteraction());
    act(() => {
      window.dispatchEvent(new Event("keydown"));
    });
    const removed = remove.mock.calls.map(([type]) => type);
    expect(removed).toEqual(
      expect.arrayContaining(["pointerdown", "keydown", "wheel", "touchstart"]),
    );
    remove.mockRestore();
  });
});
