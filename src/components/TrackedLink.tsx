'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import { track, type TrackEvent } from '@/lib/track'

// A link that reports its click (call_click / viber_click / email_click /
// quote_click, with where it sits). For buttons in server-rendered pages and
// components, which cannot attach an onClick themselves; client components call
// track() directly.
type Props = Omit<ComponentProps<'a'>, 'href'> & {
  href: string
  event: TrackEvent
  location: string
}

export default function TrackedLink({ href, event, location, onClick, children, ...rest }: Props) {
  const handleClick: NonNullable<ComponentProps<'a'>['onClick']> = (e) => {
    track(event, location)
    onClick?.(e)
  }
  // Site pages use the router; tel:, viber: and mailto: links are plain anchors.
  if (href.startsWith('/')) {
    return (
      <Link href={href} onClick={handleClick} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}
