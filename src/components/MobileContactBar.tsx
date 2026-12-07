import { SITE, PHONE_HREF } from '@/lib/site'
import TrackedLink from '@/components/TrackedLink'

// Call and Viber buttons pinned to the bottom of the screen on phones -- the
// two ways a buyer most often reaches the shop. Hidden from tablet width up,
// where the header already shows the number. Plain links (no JavaScript), so
// they work instantly; each click is counted as call_click / viber_click with
// location "mobile_bar".
export default function MobileContactBar() {
  return (
    <div
      data-track-placement="mobile_bar"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 flex border-t border-[#fdfffc]/10 bg-[#05100d] pb-[env(safe-area-inset-bottom)]"
    >
      <TrackedLink
        href={PHONE_HREF}
        event="call_click"
        location="mobile_bar"
        aria-label={`Call ${SITE.phone.display}`}
        className="flex flex-1 items-center justify-center gap-2.5 bg-[#149911] py-3.5 text-[13px] font-bold uppercase tracking-[0.14em] text-white active:bg-[#10750e]"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
        Call
      </TrackedLink>
      {SITE.viberEnabled && (
        <TrackedLink
          href={SITE.viberUrl}
          event="viber_click"
          location="mobile_bar"
          aria-label="Chat on Viber"
          className="flex flex-1 items-center justify-center gap-2.5 bg-[#7360f2] py-3.5 text-[13px] font-bold uppercase tracking-[0.14em] text-white active:bg-[#5d4ad6]"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
          Viber
        </TrackedLink>
      )}
    </div>
  )
}
