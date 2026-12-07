// The public website's business details, in one place.
//
// Header, footer, About, the 404 page, the mobile call/Viber bar and the
// structured data all read from here, so the phone number can never differ
// between pages. To change the number shown on the website, change it here.

const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export const SITE = {
  name: 'Primegen Trading Corporation',
  url: siteUrl,

  // The one phone number the website shows. It is the number used for website
  // leads only; printed quotations, POs and delivery documents keep their own.
  phone: {
    display: '0947 150 5272',
    // International format for tel: links.
    tel: '+639471505272',
    // Format used in the business structured data (per the G1 clean-up list).
    markup: '+63 947 150 5272',
  },
  // Opens a Viber chat with the same number (mobile; ignored by desktop browsers
  // without Viber installed).
  viberUrl: 'viber://chat?number=%2B639471505272',
  // The Viber button should only be live once it is confirmed that the number is on
  // Viber. Set to false to hide it (the Call button then fills the bar).
  viberEnabled: true,

  email: 'sales@primegentradingcorp.com',

  address: {
    street: 'Southern City Homes, YG Building, Cebu St, 4 Tanzang Luma',
    locality: 'Imus',
    region: 'Cavite',
    postalCode: '4103',
    country: 'PH',
    oneLine: 'Southern City Homes, YG Building, Cebu St, 4 Tanzang Luma, Imus, Cavite 4103',
  },
  geo: { latitude: 14.4297, longitude: 120.9367 },

  // Open weekdays only. Used for the hours shown on the site and in the business
  // structured data -- keep it the same as the Google Business Profile.
  hours: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00',
    closes: '17:00',
    display: 'Monday to Friday, 8:00 AM to 5:00 PM',
  },

  // Listed in the business structured data so Google connects the site to these
  // pages. The Facebook page is the one the About page already links to; the map
  // link is added when NEXT_PUBLIC_GOOGLE_MAPS_URL is set (left out while empty).
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL || 'https://www.facebook.com/primegentradingcorp/',
  mapUrl: process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL || '',
} as const

/** `tel:` link for the website phone number. */
export const PHONE_HREF = `tel:${SITE.phone.tel}`
