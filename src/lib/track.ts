"use client";

import posthog from "posthog-js";

// Sends one click event to Google Analytics and PostHog. Called from the onClick
// of every call, Viber and quote button/link on the public website.
//
//   call_click   the phone number or Call button       (tel:+639471505272)
//   viber_click  the Viber button                      (viber://chat?number=%2B639471505272)
//   quote_click  any "Request a quote" button          (/quote)
//
// `location` says where the button sits -- header, footer, product_page, about,
// mobile_bar, home -- so reports show which placements bring in leads.
export type TrackEvent = "call_click" | "viber_click" | "quote_click";

export function track(event: TrackEvent, location: string) {
  (window as any).gtag?.("event", event, { location });
  // PostHog only runs on the live site (see instrumentation-client.ts); skip
  // quietly anywhere it was not started.
  if (posthog.__loaded) posthog.capture(event, { location });
}
