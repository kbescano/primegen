"use client";

import posthog from "posthog-js";

// Sends one event to Google Analytics and PostHog. Called from the onClick of
// every call, Viber, email and quote button/link on the public website, and from
// the quote form once a request has been saved.
//
//   call_click       the phone number or Call button     (tel:+639471505272)
//   viber_click      the Viber button                    (viber://chat?number=%2B639471505272)
//   email_click      any email address link              (mailto:sales@primegentradingcorp.com)
//   quote_click      any "Request a quote" button        (/quote)
//   quote_submitted  the quote form was sent and saved   (/quote, "Send Request")
//
// `location` says where the button sits -- header, footer, product_page, about,
// mobile_bar, floating_button, not_found, home, quote_page -- so reports show
// which placements bring in leads. The weekly PostHog dashboard counts
// quote_submitted, call_click, viber_click and email_click as leads, so do not
// rename these events or the existing `location` values.
export type TrackEvent =
  | "call_click"
  | "viber_click"
  | "email_click"
  | "quote_click"
  | "quote_submitted";

// Extra details for an event. Product names and counts only -- never a
// customer's name, phone or email.
export type TrackProps = Record<string, string | number | string[]>;

export function track(event: TrackEvent, location: string, props: TrackProps = {}) {
  // Analytics must never break the page: a blocked script or a failed capture
  // is swallowed here so a visitor's click or form submit still goes through.
  try {
    // Google Analytics event parameters are text or numbers (up to 100
    // characters), so a list is sent as one comma-separated, trimmed string.
    const gaProps = Object.fromEntries(
      Object.entries(props).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(", ").slice(0, 100) : value,
      ]),
    );
    (window as any).gtag?.("event", event, { location, ...gaProps });
    // PostHog only runs on the live site (see instrumentation-client.ts); skip
    // quietly anywhere it was not started.
    if (posthog.__loaded) posthog.capture(event, { location, ...props });
  } catch {
    /* tracking failed; nothing to do */
  }
}
