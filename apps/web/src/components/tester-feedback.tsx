"use client";

import { useEffect } from "react";

import { useFirstInteraction } from "@/hooks/use-first-interaction";

const TOKEN = process.env.NEXT_PUBLIC_USERBACK_TOKEN;

/**
 * Floating feedback button (screenshot, screen recording, console and
 * network details) for the public test period. Loads nothing unless
 * `NEXT_PUBLIC_USERBACK_TOKEN` is set, so set it only on the environments
 * under test. Waits for the visitor's first interaction so the widget
 * (about 170 KB) stays out of the first seconds. Delete this file after
 * testing.
 */
export function TesterFeedback() {
  const engaged = useFirstInteraction();

  useEffect(() => {
    if (!TOKEN || !engaged) return;
    let cancelled = false;
    void (async () => {
      try {
        const { default: Userback } = await import("@userback/widget");
        // Awaited so a refused token (wrong token, or a domain Userback
        // doesn't allow) lands in the catch, not in error reporting.
        if (!cancelled) await Userback(TOKEN);
      } catch (error) {
        console.warn("Userback widget failed to load", error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [engaged]);

  return null;
}
