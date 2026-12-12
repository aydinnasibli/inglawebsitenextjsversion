"use client";

import { useSyncExternalStore } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
    const query = window.matchMedia(REDUCED_MOTION);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

function subscribeVisibility(onChange: () => void) {
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
}

/**
 * The server assumes reduced motion, so nothing moves before hydration and
 * the global reduced-motion CSS (which shortens every animation to 0.01ms)
 * can never fire a timer in a loop.
 */
export function usePrefersReducedMotion() {
    return useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => true);
}

export function usePageHidden() {
    return useSyncExternalStore(subscribeVisibility, () => document.hidden, () => false);
}
