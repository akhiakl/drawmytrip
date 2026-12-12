// Captures the landing map stills (`public/landing/map-*.webp`) that
// LandingMapStill shows before the live map starts. Run against a
// production server with real tiles: `pnpm build && pnpm start`, then
// `pnpm capture:still` (BASE_URL defaults to http://localhost:3000).
import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = new URL("../public/landing/", import.meta.url);
const QUALITY = 0.7;

const LAYOUTS = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};

// Only the map (inside <main>) belongs in the picture: the panel, top bar,
// action bar and toasts are live on top of it.
const MAP_ONLY = `
  body * { visibility: hidden !important; }
  main, main * { visibility: visible !important; }
  [data-map-still] { display: none !important; }
`;

async function capture(browser, layout, theme) {
  const context = await browser.newContext({
    ...LAYOUTS[layout],
    colorScheme: theme,
  });
  const page = await context.newPage();
  await page.goto(BASE_URL);
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Shift");
  await page.locator("[data-map-still]").waitFor({ state: "detached" });
  await page.waitForLoadState("networkidle");
  // Let the route draw and the labels declutter.
  await page.waitForTimeout(4000);
  await page.addStyleTag({ content: MAP_ONLY });
  await page.waitForTimeout(500);
  const png = await page.screenshot();
  const webp = await page.evaluate(
    async ({ base64, quality }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext("2d").drawImage(image, 0, 0);
      return canvas.toDataURL("image/webp", quality).split(",")[1];
    },
    { base64: png.toString("base64"), quality: QUALITY },
  );
  const file = new URL(`map-${layout}-${theme}.webp`, OUT);
  await writeFile(file, Buffer.from(webp, "base64"));
  console.info(`${file.pathname} ${Math.round((webp.length * 0.75) / 1024)} KB`);
  await context.close();
}

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH,
});
for (const layout of Object.keys(LAYOUTS))
  for (const theme of ["light", "dark"]) await capture(browser, layout, theme);
await browser.close();
