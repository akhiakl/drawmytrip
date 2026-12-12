import { test as base, expect, type Page } from "@playwright/test";

import type { Trip } from "@/lib/trip";

export { expect, type Page } from "@playwright/test";

export const FAKE_UPSTASH_URL = `http://127.0.0.1:${process.env.FAKE_UPSTASH_PORT ?? 8079}`;

/** Blank vector style so the map renders without reaching OpenFreeMap. */
const BLANK_STYLE = {
  version: 8,
  sources: {},
  layers: [
    { id: "bg", type: "background", paint: { "background-color": "#e8e2d0" } },
  ],
};

/** Writes a shared snapshot straight into the fake Upstash store. */
export async function seedSharedTrip(id: string, trip: Trip): Promise<void> {
  const response = await fetch(FAKE_UPSTASH_URL, {
    method: "POST",
    body: JSON.stringify(["SET", `trip:${id}`, JSON.stringify(trip)]),
  });
  if (!response.ok) throw new Error(`seed failed: ${response.status}`);
}

/** Every test starts with the third-party map edge stubbed out. */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, provide) => {
    await page.route("https://tiles.openfreemap.org/**", (route) =>
      route.fulfill({ json: BLANK_STYLE }),
    );
    await provide(page);
  },
});

/**
 * The landing shows a still of its map until the visitor first interacts;
 * press a harmless key (retried until hydration has wired the listener)
 * and wait for the live map.
 */
export async function startLiveMap(page: Page): Promise<void> {
  await expect(async () => {
    await page.keyboard.press("Shift");
    await expect(page.locator(".atlas-map")).toBeAttached({ timeout: 1000 });
  }).toPass();
}

/** Adds a blank stop from the editor's Add stop dialog. */
export async function addBlankStop(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Add stop", exact: true }).click();
  await page
    .getByRole("button", { name: "Add a blank stop and type it in" })
    .click();
}

/** Adds a city found by search from the editor's Add stop dialog. */
export async function addCityStop(page: Page, city: string): Promise<void> {
  await page.getByRole("button", { name: "Add stop", exact: true }).click();
  await page.getByPlaceholder("Search for a city…").fill(city);
  await page.getByRole("option", { name: new RegExp(city) }).click();
}

/** Picks an item from a stop's "More for …" menu. */
export async function stopMenu(
  page: Page,
  stop: string,
  item: string,
): Promise<void> {
  await page.getByRole("button", { name: `More for ${stop}` }).click();
  await page.getByRole("menuitem", { name: item }).click();
}
