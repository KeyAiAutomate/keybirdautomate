/**
 * PRICING - every number and every line on the Pricing page lives here.
 *
 * Prices are USD and come from the Nov 2026 market check: Philippine GHL VAs
 * post $6-15/hr, Upwork GHL offers sit around $16-17/hr, mid-level freelancers
 * charge $30-60/hr and GHL setup agencies quote $299-5,500 one-time. These
 * sit above the VA tier and well under US agencies.
 *
 * The pricing psychology used on the page, so you know what to keep when you
 * edit:
 *   - Charm prices ($697, not $700): read as a lower band.
 *   - Three tiers, the middle one highlighted: most buyers pick the middle.
 *   - Anchoring: the top tier and the "if bought separately" price make the
 *     middle tier look like the smart choice.
 *   - Savings shown in dollars, not percent: "$494" feels bigger than "17%".
 *   - Pay-in-full discount vs split payments: the split option lowers the
 *     entry barrier, the discount rewards paying upfront.
 *   - Cost comparison: next to a $3,500+/mo human assistant, a one-time build
 *     looks small.
 *   - Risk reversal: fixed price and tested before launch.
 *   - Transparency: the GoHighLevel subscription is called out, so no surprise.
 *
 * Keep the claims honest. Do not add scarcity ("only 2 spots left") unless it
 * is true.
 */

export type Billing = 'full' | 'split'

export type Tier = {
  id: string
  name: string
  /** One line under the name: who it is for. */
  tagline: string
  /** The paragraph under the price: what the client gets and why it matters. */
  description: string
  /** Pay-in-full price. */
  price: number
  /** What the services inside cost one by one. Shown struck through. */
  separately?: number
  /** Split payments: how many, and how much each. Totals a bit more than full. */
  split: { count: number; each: number }
  badge?: string
  featured?: boolean
  /** Every feature row, in the same order on all three cards. */
  features: { label: string; included: boolean }[]
  support: string
  cta: string
}

/** The feature rows, in order. Each tier switches them on or off. */
const ROWS = [
  'Instant reply to forms and Facebook messages',
  'Day 1, 3 and 7 follow-up that stops on reply',
  'Self-booking calendar, reminders and no-show rebooking',
  'CRM pipeline with an owner and a stage for every lead',
  'Old lists cleaned and de-duplicated before import',
  'AI lead scoring 0 to 100 with hot-lead alerts',
  'One-click client onboarding (welcome, intake, Drive folder)',
  'Branded funnel with Stripe checkout',
] as const

const rows = (count: number) => ROWS.map((label, i) => ({ label, included: i < count }))

export const TIERS: Tier[] = [
  {
    id: 'quick-reply',
    name: 'Quick Reply',
    tagline: 'Stop losing leads to slow replies',
    description:
      'Every new inquiry gets an answer in seconds and follow-up until they book a call. The fastest way to win back the leads you are missing today.',
    price: 697,
    split: { count: 2, each: 359 },
    features: rows(3),
    support: '14 days of support after launch',
    cta: 'Start with Quick Reply',
  },
  {
    id: 'lead-engine',
    name: 'Lead Engine',
    tagline: 'Reply, qualify and book on autopilot',
    description:
      'Quick Reply plus a clean CRM and AI that scores every lead, so your agents call the ready buyers and sellers first. Our most chosen package.',
    price: 2497,
    separately: 2991,
    split: { count: 3, each: 865 },
    badge: 'Most popular',
    featured: true,
    features: rows(6),
    support: '30 days of support after launch',
    cta: 'Get the Lead Engine',
  },
  {
    id: 'full-autopilot',
    name: 'Full Autopilot',
    tagline: 'Your whole front office, automated',
    description:
      'All five services in one build: from the first click on your page to a paid, onboarded client. Built for teams that want every step handled.',
    price: 3997,
    separately: 4385,
    split: { count: 3, each: 1385 },
    badge: 'Best value',
    features: rows(8),
    support: '60 days of support + first month of Care free',
    cta: 'Go Full Autopilot',
  },
]

/** One service on its own: for clients who need a single fix. */
export type Single = {
  index: string
  title: string
  price: number
  description: string
  /** Matches a case study slug, so the price links to its proof. */
  slug: string
}

export const SINGLES: Single[] = [
  {
    index: '01',
    title: 'AI Lead Qualification',
    price: 1497,
    description: 'Claude scores every inquiry, writes a fair-housing safe summary and alerts an agent on hot leads. Costs under 1 cent per lead to run.',
    slug: 'ai-lead-qualification',
  },
  {
    index: '02',
    title: 'CRM Setup & Cleanup',
    price: 797,
    description: 'One clean pipeline with an owner and next step for every lead, old lists de-duplicated, and a broker alert when a lead waits an hour.',
    slug: 'real-estate-crm',
  },
  {
    index: '03',
    title: 'Lead Follow-Up & Booking',
    price: 697,
    description: 'Instant replies, day 1, 3 and 7 follow-up, a self-booking calendar, reminders and no-show rebooking.',
    slug: 'lead-to-appointment-automation',
  },
  {
    index: '04',
    title: 'Client Onboarding',
    price: 697,
    description: 'One click sends the welcome and intake form, creates the Drive folder and tracker row, and books the kickoff call.',
    slug: 'client-onboarding-automation',
  },
  {
    index: '05',
    title: 'Funnels, Payments & Tickets',
    price: 697,
    description: 'Sales or registration pages with Stripe checkout, instant confirmation, ticket numbers and timed reminder emails.',
    slug: 'event-ticketing-system',
  },
]

/** Monthly care: keeps the build running and improving after launch. */
export type Care = {
  name: string
  price: number
  description: string
  points: string[]
  featured?: boolean
}

export const CARE: Care[] = [
  {
    name: 'Care',
    price: 297,
    description: 'For a system that is live and working. I keep it that way.',
    points: ['Up to 8 hours a month', 'Fixes when something breaks', 'Monthly health check of every workflow', 'Reply within 1 business day'],
  },
  {
    name: 'Care Plus',
    price: 547,
    description: 'For teams that want the system to keep getting better every month.',
    points: ['Up to 20 hours a month', 'Everything in Care', 'New workflows and changes each month', 'Priority replies within US hours'],
    featured: true,
  },
]

/** Short reassurances under the tiers: the risk reversal. */
export const PROMISES = [
  { title: 'Fixed price', body: 'You approve the price and the scope before I start. No hourly surprises.' },
  { title: 'Tested before launch', body: 'Every path runs with test contacts. If a test fails, I fix it before you pay the final part.' },
  { title: 'Yours to keep', body: 'Built in your own accounts, with plain-English documentation. No lock-in.' },
]

/** The cost comparison: what the same job costs done another way. Sources:
 *  human ISA $3,500-6,500/mo (Bitontree), AI SaaS $499-4,999/mo (Swiftleads),
 *  GHL agency setups $2,000-5,500 (agency price pages, Nov 2026). */
export const COMPARE = [
  { label: 'A human inside-sales assistant', cost: '$3,500+', per: 'every month' },
  { label: 'An AI lead-follow-up platform', cost: '$499+', per: 'every month, plus setup' },
  { label: 'A typical GoHighLevel agency setup', cost: '$2,000–5,500', per: 'one time' },
  { label: 'Lead Engine with me', cost: '$2,497', per: 'one time, yours to keep', highlight: true },
]

/** Things the client pays for on their own side. Saying so builds trust. */
export const NOT_INCLUDED =
  'Your GoHighLevel subscription (from $97/mo) and usage like SMS and email are paid directly to HighLevel. AI scoring costs under 1 cent per lead on your own Claude account.'

export const PRICING_FAQS = [
  {
    q: 'Which package should I pick?',
    a: 'If leads wait too long for a reply, start with Quick Reply. If you get more leads than your agents can read, the Lead Engine pays for itself fastest. Not sure? Book a free call and I will tell you which one fixes your biggest leak first.',
  },
  {
    q: 'Can I start small and upgrade later?',
    a: 'Yes. What you paid for Quick Reply counts toward the Lead Engine or Full Autopilot if you upgrade within 60 days.',
  },
  {
    q: 'How do the split payments work?',
    a: 'The first part is paid when we start, the rest monthly. Paying in full upfront costs less overall.',
  },
  {
    q: 'How long does a build take?',
    a: 'Quick Reply usually takes 1 week. The Lead Engine takes 2 to 3 weeks and Full Autopilot 3 to 4 weeks, including testing.',
  },
]

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`
