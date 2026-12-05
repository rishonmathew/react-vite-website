// Lender panel shown as logo tiles.
// Logos are each lender's own artwork, taken from the lender's official website
// (December 2026) and stored in /public/lenders/. NAB and Macquarie are the
// dark-on-light versions of their header logos so they read on a white tile.
// TODO: only keep lenders the broker is accredited with. If the aggregator's
// marketing kit has newer artwork, drop it into /public/lenders/ with the same name.
// A lender without `logo` falls back to a coloured wordmark tile.

export const lenders = [
  { name: 'Commonwealth Bank', label: 'CommBank', logo: '/lenders/cba.svg', kind: 'Big four' },
  { name: 'Westpac', label: 'Westpac', logo: '/lenders/westpac.svg', kind: 'Big four' },
  { name: 'ANZ', label: 'ANZ', logo: '/lenders/anz.svg', kind: 'Big four' },
  { name: 'NAB', label: 'nab', logo: '/lenders/nab.svg', kind: 'Big four' },
  { name: 'Macquarie', label: 'Macquarie', logo: '/lenders/macquarie.svg', kind: 'Bank' },
  { name: 'ING', label: 'ING', logo: '/lenders/ing.webp', kind: 'Bank' },
  { name: 'St.George', label: 'St.George', logo: '/lenders/stgeorge.svg', kind: 'Bank' },
  { name: 'Bankwest', label: 'Bankwest', logo: '/lenders/bankwest.svg', kind: 'Bank' },
  { name: 'Suncorp', label: 'Suncorp', logo: '/lenders/suncorp.png', kind: 'Bank' },
  { name: 'BOQ', label: 'BOQ', logo: '/lenders/boq.svg', kind: 'Bank' },
  { name: 'AMP Bank', label: 'AMP', logo: '/lenders/amp.svg', kind: 'Bank' },
  { name: 'HSBC', label: 'HSBC', logo: '/lenders/hsbc.svg', kind: 'Bank' },
  { name: 'Bank of Melbourne', label: 'Bank of Melb.', logo: '/lenders/bankofmelbourne.svg', kind: 'Bank' },
  { name: 'Great Southern Bank', label: 'Great Southern', logo: '/lenders/gsb.svg', kind: 'Customer-owned' },
  // TODO: no official logo file found yet, so this one stays a wordmark tile
  { name: 'Heritage and People’s Choice', label: 'Heritage', bg: '#0B3D2E', fg: '#FFFFFF', kind: 'Customer-owned' },
  { name: 'Newcastle Permanent', label: 'Newcastle Perm.', logo: '/lenders/npbs.svg', kind: 'Customer-owned' },
  { name: 'Pepper Money', label: 'Pepper', logo: '/lenders/pepper.svg', kind: 'Specialist' },
  { name: 'Liberty', label: 'Liberty', logo: '/lenders/liberty.svg', kind: 'Specialist' },
  { name: 'La Trobe Financial', label: 'La Trobe', logo: '/lenders/latrobe.svg', kind: 'Specialist' },
]

// The short row used in the hero
export const heroLenders = ['Commonwealth Bank', 'Westpac', 'ANZ', 'NAB', 'Macquarie', 'ING']
