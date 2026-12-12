import { preload } from "react-dom";

const PHONE = "(max-width: 63.99rem)";
const DESKTOP = "(min-width: 64rem)";
const LIGHT = "(prefers-color-scheme: light)";
const DARK = "(prefers-color-scheme: dark)";

/** File and the media it fits (system theme; `.map-still` has the final say). */
const STILLS = [
  ["/landing/map-phone-light.webp", `${PHONE} and ${LIGHT}`],
  ["/landing/map-phone-dark.webp", `${PHONE} and ${DARK}`],
  ["/landing/map-desktop-light.webp", `${DESKTOP} and ${LIGHT}`],
  ["/landing/map-desktop-dark.webp", `${DESKTOP} and ${DARK}`],
] as const;

/**
 * A picture of the landing's live map (the sample trip, its route drawn),
 * per theme and per phone/desktop layout; `.map-still` in globals.css
 * picks the file, so only the one on screen downloads. Preloaded so it
 * paints with the page instead of after the stylesheet is applied.
 *
 * shortcut: static stills of SAMPLE_TRIP, regenerate with
 * `pnpm --filter @drawmytrip/web capture:still` (from the repo root) when SAMPLE_TRIP, the map style or the map overlays
 * change.
 */
export function LandingMapStill() {
  for (const [href, media] of STILLS) preload(href, { as: "image", media });
  return <div aria-hidden className="map-still h-full w-full" />;
}
