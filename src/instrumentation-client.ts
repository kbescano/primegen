import posthog from "posthog-js";
import { TRACKING } from "@/lib/tracking";

// PostHog for the public website (Next.js 15.3+ runs this file in the browser
// before the page loads). Page views and clicks are recorded automatically; the
// named call / Viber / quote events come from lib/track.ts.
//
// Two guards, because this file runs for every page of the app:
//  - never in the admin areas (the staff portal at /admin-dashboard and the
//    Payload /admin pages): automatic capture there would record staff screens and
//    customer details;
//  - only on the live website, so a local server or a preview deployment never
//    adds fake visits to the real numbers.
const path = window.location.pathname;
const inAdminArea = /^\/(admin|admin-dashboard|admin-login)(\/|$)/.test(path);
const onLiveSite = /(^|\.)primegentradingcorporation\.com$/.test(window.location.hostname);
// NEXT_PUBLIC_TRACKING_ANY_HOST=1 is for test builds only.
const allowedHere = onLiveSite || process.env.NEXT_PUBLIC_TRACKING_ANY_HOST === "1";

if (allowedHere && !inAdminArea) {
  posthog.init(TRACKING.posthogKey, {
    api_host: TRACKING.posthogHost,
    defaults: "2025-05-24",
  });
}
