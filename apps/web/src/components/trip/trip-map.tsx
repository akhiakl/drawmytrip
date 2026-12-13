"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";

import { useFirstInteraction } from "@/hooks/use-first-interaction";
import { usePageIdle } from "@/hooks/use-page-idle";
import { cn } from "@/lib/utils";

import type { TripMapProps } from "./map-canvas";

// Leaflet touches `window` at import time — client-only, with a sized
// fallback so the layout never shifts while the map chunk loads.
const placeholder = (
  <div
    aria-hidden
    className="h-full w-full animate-pulse rounded-[inherit] bg-muted"
  />
);

const MapCanvas = dynamic(() => import("./map-canvas"), {
  ssr: false,
  loading: () => placeholder,
});

/** How long the still takes to fade once the live map has painted. */
const STILL_FADE_MS = 300;

/**
 * Expects a positioned, sized parent (the map frame): the canvas fills it
 * absolutely because percentage heights can't resolve against flex sizing.
 *
 * With a `still` (a picture of this same map), the still shows first and
 * the live map starts on the visitor's first interaction, then the still
 * fades once the map has painted underneath it.
 */
export function TripMap({
  still,
  onReady,
  ...props
}: TripMapProps & { readonly still?: ReactNode }) {
  // The map engine is the heaviest script on the page: fetch it once the
  // page is idle so text and controls paint and respond first.
  const idle = usePageIdle();
  const engaged = useFirstInteraction();
  const live = still ? engaged : idle;
  const [painted, setPainted] = useState(false);
  const [stillGone, setStillGone] = useState(false);

  useEffect(() => {
    if (!painted) return;
    const timer = setTimeout(() => setStillGone(true), STILL_FADE_MS);
    return () => clearTimeout(timer);
  }, [painted]);

  const handleReady = () => {
    setPainted(true);
    onReady?.();
  };

  return (
    <div className="absolute inset-0">
      {live ? <MapCanvas {...props} onReady={handleReady} /> : !still && placeholder}
      {still && !stillGone && (
        <div
          aria-hidden
          data-map-still
          className={cn(
            // Above the map's own overlays (z 1000) while it loads beneath;
            // taps pass through to it.
            "pointer-events-none absolute inset-0 z-[1001] transition-opacity duration-300 motion-reduce:transition-none",
            painted && "opacity-0",
          )}
        >
          {still}
        </div>
      )}
    </div>
  );
}
