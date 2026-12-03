"use client";

// "Is someone actually looking at this page?"
//
// Pages that check the server on a timer (Mac upload progress, Storage's
// "still updating from your Mac" banner, the consolidated proofing view)
// wake the Neon database every time they check. Neon only sleeps (and stops
// charging) after 5 quiet minutes, so a page left open in a forgotten tab or
// on an unattended screen kept it awake all day and night.
//
// shouldRefresh() is true only while the tab is the one on screen AND
// someone has moved the mouse, typed, scrolled or touched the screen in the
// last 20 minutes. Timers keep running; they just skip the check. The next
// tick after someone comes back refreshes as normal.

export const IDLE_AFTER_MS = 20 * 60 * 1000;

let lastActivity = Date.now();
let listening = false;

function markActive() {
  lastActivity = Date.now();
}

function listen() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  const options = { passive: true, capture: true } as const;
  for (const name of ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchstart", "focus"]) {
    window.addEventListener(name, markActive, options);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") markActive();
  });
}

/** True while the page is on screen and someone has used it recently. */
export function shouldRefresh(idleAfterMs = IDLE_AFTER_MS): boolean {
  if (typeof document === "undefined") return false;
  listen();
  if (document.visibilityState !== "visible") return false;
  return Date.now() - lastActivity < idleAfterMs;
}

// Start listening as soon as any page imports this, so activity before the
// first timer tick counts.
listen();
