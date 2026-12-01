"use client";

import { useEffect } from "react";
import { consumeRegistrationCompletePending, trackCompleteRegistration } from "@/lib/metaPixel";

/**
 * Fires Meta CompleteRegistration once when this success page is reached after
 * a Jotform submission. Direct visits and refreshes do not send the event.
 */
export function MetaCompleteRegistration() {
  useEffect(() => {
    if (consumeRegistrationCompletePending()) {
      trackCompleteRegistration();
    }
  }, []);

  return null;
}
