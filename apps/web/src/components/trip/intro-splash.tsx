"use client";

import { useEffect, useRef } from "react";

import { Logo } from "@/components/brand/logo";

/** How long the splash holds before lifting; the route draws right after.
 * Mirrors the `intro-lift` delay in globals.css. */
export const INTRO_HOLD_MS = 1900;

// When the mounted splash lifts (performance.now() time), for a map that
// mounts later and must not draw its route behind the splash or after a
// needless wait. Null while no splash is mounted.
let liftsAt: number | null = null;

/** The draw start for a route mounting now: when the splash lifts, or one
 * hold from now when no splash is showing (editor). */
export function routeDrawStart(now: number): number {
  return liftsAt ?? now + INTRO_HOLD_MS;
}

export function IntroSplash({
  title,
  eyebrow,
  route,
}: {
  readonly title: string;
  readonly eyebrow: string;
  readonly route: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // The lift is a CSS animation (`.intro-splash`), so it runs from first
  // paint without waiting for hydration; read when it started to know
  // when it ends.
  useEffect(() => {
    const started = ref.current?.getAnimations?.()[0]?.startTime;
    liftsAt =
      (typeof started === "number" ? started : performance.now()) + INTRO_HOLD_MS;
    return () => {
      liftsAt = null;
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="intro-splash fixed inset-0 z-[90] grid place-items-center bg-paper"
    >
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        <Logo className="mb-5 text-2xl" />
        <p className="eyebrow">{eyebrow}</p>
        <p className="font-display text-5xl font-normal tracking-tight sm:text-7xl">
          {title}
        </p>
        <p className="text-[15px] text-muted-foreground">{route}</p>
      </div>
    </div>
  );
}
