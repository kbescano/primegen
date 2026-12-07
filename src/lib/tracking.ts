// Tracking settings for the public website (from the Primegen Tracking Setup guide).
//
// These are public identifiers, meant to sit in front-end code:
//   Google tag (linked to the Google Analytics 4 property)  GTM-P7BMS95G
//   PostHog project token, US cloud                         phc_...
// Each can be overridden with an environment variable (used by test builds).

export const TRACKING = {
  googleTagId: process.env.NEXT_PUBLIC_GOOGLE_TAG_ID || 'GTM-P7BMS95G',
  posthogKey: process.env.NEXT_PUBLIC_POSTHOG_KEY || 'phc_nb5iYzY6jk5DhZsbYY6eyyeRgdR8KbYkkzGqfaPL2Pmu',
  posthogHost: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
} as const

/**
 * Should the Google tag be in the page? Yes for the real site (a production
 * build), no for `next dev` and for Vercel preview deployments, so testing never
 * adds fake visits to Google Analytics.
 */
export function googleTagEnabled(): boolean {
  return process.env.NODE_ENV === 'production' && process.env.VERCEL_ENV !== 'preview'
}
