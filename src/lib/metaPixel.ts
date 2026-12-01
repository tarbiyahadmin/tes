/** Single Meta Pixel for the whole site (all programs share this ID). */
export const META_PIXEL_ID = "316917984385367";

const REGISTRATION_PENDING_KEY = "ta.meta.completeRegistration.pending";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function markRegistrationCompletePending(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(REGISTRATION_PENDING_KEY, "1");
  } catch {
    // Ignore quota / private-mode failures; conversion still depends on thank-you + pixel.
  }
}

/** Returns true once per successful submit; later refreshes do not re-fire. */
export function consumeRegistrationCompletePending(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.sessionStorage.getItem(REGISTRATION_PENDING_KEY) !== "1") return false;
    window.sessionStorage.removeItem(REGISTRATION_PENDING_KEY);
    return true;
  } catch {
    return false;
  }
}

export function trackCompleteRegistration(): void {
  if (typeof window === "undefined") return;

  const fire = (): boolean => {
    if (typeof window.fbq !== "function") return false;
    window.fbq("track", "CompleteRegistration");
    return true;
  };

  if (fire()) return;

  const started = Date.now();
  const timer = window.setInterval(() => {
    if (fire() || Date.now() - started > 8000) {
      window.clearInterval(timer);
    }
  }, 100);
}
