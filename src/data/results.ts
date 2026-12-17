/**
 * Verified results for /results, the Home Results card and the phone Home.
 *
 * Every number comes from a project's own test report or documentation in
 * "Upskill Folder/", and the same numbers appear in that project's case study
 * (src/data/case-studies.ts). If you change one here, change it there too.
 * Nothing is estimated: the sample builds have no sales data, so no revenue
 * or time-saved figures are claimed.
 */

export type Result = {
  value: string
  label: string
  detail: string
  /** Case study slug that documents it. */
  slug: string
  project: string
}

/** The four headline results. */
export const HEADLINE_RESULTS: Result[] = [
  {
    value: '18/18',
    label: 'AI tests passed',
    detail: 'Hot, warm and cold leads, rentals, a prompt-injection attempt and a fair-housing check, all routed correctly.',
    slug: 'ai-lead-qualification',
    project: 'AI Lead Qualification',
  },
  {
    value: '15/15',
    label: 'CRM test cases passed',
    detail: 'Assignment, lead temperature, duplicate data, follow-up, bookings and the old-list import.',
    slug: 'real-estate-crm',
    project: 'Real Estate CRM',
  },
  {
    value: '9',
    label: 'Issues caught before launch',
    detail: 'Found in testing and fixed or worked around before a single real lead went through the system.',
    slug: 'lead-to-appointment-automation',
    project: 'Lead-to-Appointment',
  },
  {
    value: 'Seconds',
    label: 'To reply to every new inquiry',
    detail: 'An instant confirmation goes out the moment the form is sent, even at night and on weekends.',
    slug: 'lead-to-appointment-automation',
    project: 'Lead-to-Appointment',
  },
]

/** More results, grouped by the build they came from. */
export const PROJECT_RESULTS: { slug: string; project: string; kind: 'client' | 'sample'; results: { value: string; label: string }[] }[] = [
  {
    slug: 'event-ticketing-system',
    project: 'Event Ticketing & Payments',
    kind: 'client',
    results: [
      { value: '0', label: 'Manual steps for the organizer per registration' },
      { value: '3', label: 'Ways to register and pay online' },
      { value: '320–1920px', label: 'Every page tested from small phone to desktop' },
    ],
  },
  {
    slug: 'ai-lead-qualification',
    project: 'AI Lead Qualification',
    kind: 'sample',
    results: [
      { value: '~1 min', label: 'From form submit to a scored, routed lead' },
      { value: '97 · 95 · 92', label: 'Same hot lead sent 3 times, same label every time' },
      { value: '<1¢', label: 'AI cost per lead' },
    ],
  },
  {
    slug: 'real-estate-crm',
    project: 'Real Estate CRM',
    kind: 'sample',
    results: [
      { value: '1 hr', label: 'Speed-to-lead alert when nobody has called' },
      { value: '20 → 15', label: 'Old lead rows cleaned into clean leads, 4 duplicates removed' },
      { value: '2', label: 'Issues caught in testing and fixed before sign-off' },
    ],
  },
  {
    slug: 'lead-to-appointment-automation',
    project: 'Lead-to-Appointment',
    kind: 'sample',
    results: [
      { value: '1 · 3 · 7', label: 'Follow-up days, stopping the moment a lead replies' },
      { value: '24h + 1h', label: 'Reminders before every booked call' },
      { value: '5', label: 'Small workflows, each easy to test and fix' },
    ],
  },
  {
    slug: 'client-onboarding-automation',
    project: 'Client Onboarding',
    kind: 'sample',
    results: [
      { value: '1 click', label: 'Moving a deal to Won starts the whole onboarding' },
      { value: '~1 hr', label: 'Of manual setup per client, now automatic' },
      { value: '$0', label: 'Extra software, on the Make free plan' },
    ],
  },
]

/** How the numbers were measured. */
export const METHOD = [
  { title: 'Test contacts only', body: 'Every test used a made-up contact, so no real person was ever emailed by mistake.' },
  { title: 'Checked in the system', body: 'Results were confirmed in execution logs, contact records, the pipeline and the inbox.' },
  { title: 'Fix and test again', body: 'When a test failed, I found the cause, fixed it and ran it again with a new contact.' },
  { title: 'Written down', body: 'Every number on this page is in a test report or project document, with screenshots.' },
]
