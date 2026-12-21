import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle,
  FileText,
  Flask,
  MapTrifold,
  RocketLaunch,
  ShieldCheck,
  Wrench,
  Wallet,
} from '@/components/slab'
import type { Icon } from '@/components/slab'
import Autopilot, { TOOLS } from '@/components/Autopilot'

/**
 * ServicesGrid - the Services view on one glass sheet.
 *
 * Built to sell, top to bottom: the five services first (each one is a build
 * from the Projects page, and links to its case study as proof), then what
 * every build includes, the three-step method on the dark plate, the live
 * lead-to-booking flow, and one closing call to action.
 *
 * Every service maps to a real build in src/data/case-studies.ts. Keep the
 * claims here inside what those case studies show.
 */

/* ---------- The services ---------- */

const GHL = '/icons/gohighlevel.png'
const MAKE = '/icons/tools/make.svg'
const CLAUDE = '/icons/anthropic.svg'
const SHEETS = '/icons/tools/google-sheets.svg'
const GWS = '/icons/googleworkspace.svg'
const GCAL = '/icons/tools/google-calendar.svg'
const META = '/icons/tools/meta.svg'

type Service = {
  index: string
  title: string
  description: string
  /** The outcome, in two or three words. */
  chip: string
  logos: string[]
  bullets: string[]
  bestFor: string
  /** The case study that proves it. */
  proof: { slug: string; label: string }
}

const SERVICES: Service[] = [
  {
    index: '01',
    title: 'AI Lead Qualification',
    description: 'AI reads every inquiry, scores it, and puts ready buyers and sellers in front of an agent first.',
    chip: 'Best leads first',
    logos: [GHL, MAKE, CLAUDE],
    bullets: [
      'Each lead scored 0 to 100 on timeline, financing, motivation and detail',
      'Hot leads trigger an agent alert and a 15-minute call task',
      'Fair-housing safe summaries, and unclear cases go to a person',
    ],
    bestFor: 'Real estate teams getting more inquiries than agents can read',
    proof: { slug: 'ai-lead-qualification', label: 'See the AI build' },
  },
  {
    index: '02',
    title: 'CRM Setup & Cleanup',
    description: 'One clean CRM where every lead has an owner, a stage and a next step.',
    chip: 'No missed leads',
    logos: [GHL, SHEETS],
    bullets: [
      'Buyers, sellers and investors assigned to the right agent',
      'Broker alert when a lead waits 1 hour with no call',
      'Old lists cleaned and de-duplicated before import',
    ],
    bestFor: 'Brokerages with leads spread across portals, forms and spreadsheets',
    proof: { slug: 'real-estate-crm', label: 'See the CRM build' },
  },
  {
    index: '03',
    title: 'Lead Follow-Up & Booking',
    description: 'Every inquiry gets a reply in seconds, follow-up on schedule, and a link to book a call.',
    chip: 'More booked calls',
    logos: [GHL, GCAL, META],
    bullets: [
      'Instant reply to forms and Facebook messages',
      'Day 1, 3 and 7 follow-up that stops when they reply',
      'Self-booking, reminders and no-show rebooking',
    ],
    bestFor: 'Accountants, consultants and coaches who sell through a consultation call',
    proof: { slug: 'lead-to-appointment-automation', label: 'See the booking build' },
  },
  {
    index: '04',
    title: 'Client Onboarding',
    description: 'One click sends the welcome, collects the intake form, and sets up the client’s files.',
    chip: 'Smooth first week',
    logos: [GHL, MAKE, GWS],
    bullets: [
      'Welcome email and form, with automatic reminders',
      'Drive folder, client brief and tracker row, created for you',
      'Team tasks and a kickoff booking link',
    ],
    bestFor: 'Agencies, studios and consultants',
    proof: { slug: 'client-onboarding-automation', label: 'See the onboarding build' },
  },
  {
    index: '05',
    title: 'Funnels, Payments & Tickets',
    description: 'Branded pages that take payment and deliver what was bought, automatically.',
    chip: 'Paid in minutes',
    logos: [GHL],
    bullets: [
      'Sales, registration and checkout pages',
      'Stripe payments with instant confirmation',
      'Ticket numbers and timed reminder emails',
    ],
    bestFor: 'Events, programs and paid offers',
    proof: { slug: 'event-ticketing-system', label: 'See the client build' },
  },
]

/* ---------- Every build includes ---------- */

const INCLUDES: { title: string; body: string; Icon: Icon }[] = [
  { title: 'Tested before launch', body: 'Every path is run with test contacts, then fixed and re-tested.', Icon: Flask },
  { title: 'Built to fail safely', body: 'If a step breaks, a person is alerted. No lead gets stuck.', Icon: ShieldCheck },
  { title: 'Documented in plain English', body: 'Clear names and a written guide your team can follow.', Icon: FileText },
  { title: 'No paid add-ons by default', body: 'Built with the tools you have, unless an add-on earns its place.', Icon: Wallet },
]

/* ---------- The method ---------- */

type Stage = {
  index: string
  label: string
  body: string
  Icon: Icon
  chips: string[]
}

const STAGES: Stage[] = [
  {
    index: '01',
    label: 'Map',
    body: 'On a free call we find where leads and admin slip through the cracks, and pick the fix with the biggest payoff.',
    Icon: MapTrifold,
    chips: ['Free call', 'Process map', 'Written plan'],
  },
  {
    index: '02',
    label: 'Build & test',
    body: 'I build it in your tools and test every path with test contacts before a real customer touches it.',
    Icon: Wrench,
    chips: ['Your accounts', 'Test contacts', 'Fix & re-test'],
  },
  {
    index: '03',
    label: 'Launch & hand over',
    body: 'It goes live, and your team gets plain-English documentation of how it works and what to do when.',
    Icon: RocketLaunch,
    chips: ['Go live', 'Documentation', 'Team handover'],
  },
]

/** The tool marks, stacked horizontally on white tiles (same as Projects). */
function Marks({ logos }: { logos: string[] }) {
  return (
    <span className="bento__logos" aria-hidden="true">
      {logos.map((src) => (
        <span key={src} className="bento__logo">
          <img src={src} alt="" width={22} height={22} decoding="async" />
        </span>
      ))}
    </span>
  )
}

/* ---------- The page ---------- */

export default function ServicesGrid() {
  return (
    <section className="pgrid sgrid" aria-labelledby="services-title">
      <header className="pgrid__head sgrid__head">
        <span className="pgrid__eyebrow">Services</span>
        <h1 className="pgrid__title" id="services-title">
          Stop losing leads to slow replies and busywork.
        </h1>
        <p className="pgrid__lede">
          I build GoHighLevel systems for real estate teams that reply in seconds, score every lead and follow up until they book, so your agents spend their time on calls, not admin. Also building for agencies, consultants and event organizers. Every service below links to a working build you can open.
        </p>
        <div className="sgrid__head-actions">
          <Link to="/contact" className="sgrid__btn sgrid__btn--primary">
            <CalendarCheck size={16} weight="duotone" aria-hidden="true" />
            Book a free call
          </Link>
          <Link to="/projects" className="sgrid__btn">
            See the projects
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <div className="home__glass sgrid__glass">
        {/* The five services, each tied to the build that proves it. */}
        <div className="sgrid__offers">
          <div className="sgrid__offers-head">
            <h2 className="sgrid__offers-title">What I can build for you</h2>
            <p className="sgrid__offers-sub">Pick one problem to start. Each service links to its case study.</p>
          </div>
          <ul className="bento sgrid__services" role="list">
            {SERVICES.map((s) => (
              <li key={s.title} className="bento__card sgrid__service">
                <span className="bento__head">
                  <span className="sgrid__service-top">
                    <Marks logos={s.logos} />
                    <span className="sgrid__service-index" aria-hidden="true">{s.index} / 05</span>
                  </span>
                  <h3 className="bento__title sgrid__service-title">{s.title}</h3>
                  <span className="bento__desc">{s.description}</span>
                </span>
                <span className="sgrid__chip">{s.chip}</span>
                <ul className="sgrid__bullets" role="list">
                  {s.bullets.map((b) => (
                    <li key={b} className="sgrid__bullet">
                      <CheckCircle size={15} weight="duotone" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <span className="sgrid__service-foot">
                  <span className="sgrid__best">
                    <span className="sgrid__best-label">Best for</span>
                    {s.bestFor}
                  </span>
                  <Link to={`/projects/${s.proof.slug}`} className="sgrid__proof">
                    {s.proof.label}
                    <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* What comes with every build: the reasons to trust the work. */}
        <ul className="sgrid__includes" role="list" aria-label="Included in every build">
          {INCLUDES.map(({ title, body, Icon: IncIcon }) => (
            <li key={title} className="sgrid__include">
              <span className="sgrid__include-icon" aria-hidden="true">
                <IncIcon size={18} weight="duotone" />
              </span>
              <span className="sgrid__include-text">
                <span className="sgrid__include-title">{title}</span>
                <span className="sgrid__include-body">{body}</span>
              </span>
            </li>
          ))}
        </ul>

        {/* One dark plate: how a project runs, in three steps. */}
        <div className="sgrid__method" aria-labelledby="method-title">
          <div className="sgrid__method-copy">
            <span className="sgrid__method-eyebrow">How we work</span>
            <h2 className="sgrid__method-title" id="method-title">
              Map. Build. Launch.
              <br />
              <span>Three steps, no guesswork.</span>
            </h2>
            <p className="sgrid__method-sub">
              You always know what is being built, why, and how it was tested.
            </p>
          </div>

          <ol className="sgrid__stages" role="list">
            {STAGES.map((s, i) => {
              const StageIcon = s.Icon
              return (
                <li key={s.index} className="sgrid__stage" style={{ '--i': i } as CSSProperties}>
                  <span className="sgrid__stage-ghost" aria-hidden="true">{s.index}</span>
                  <span className="sgrid__stage-icon" aria-hidden="true">
                    <StageIcon size={22} weight="duotone" />
                  </span>
                  <h3 className="sgrid__stage-label">{s.label}.</h3>
                  <p className="sgrid__stage-body">{s.body}</p>
                  <ul className="sgrid__stage-chips" role="list" aria-label={`${s.label} includes`}>
                    {s.chips.map((c) => (
                      <li key={c} className="sgrid__stage-chip">{c}</li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ol>
        </div>

        {/* The live workflow: the lead-to-booking build, animated. */}
        <div className="sgrid__flow">
          <header className="sgrid__flow-head">
            <div className="sgrid__flow-copy">
              <span className="sgrid__flow-eyebrow">Live automation</span>
              <h2 className="sgrid__flow-title">From new inquiry to booked call, on its own.</h2>
              <p className="sgrid__flow-sub">
                A lead comes in, gets an instant reply and an owner, and is followed up until they book. Booked calls get reminders. Leads who are not ready yet move to nurture instead of being forgotten.
              </p>
            </div>
            <ul className="sgrid__flow-tools" role="list" aria-label="Tools that power this flow">
              {TOOLS.map(({ Icon: ToolIcon, label }) => (
                <li key={label} className="sgrid__flow-tool">
                  <ToolIcon size={14} weight="duotone" aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </header>
          <div className="sgrid__flow-main">
            <Autopilot compact maxScale={1.08} />
          </div>
        </div>

        {/* Close: one clear next step. */}
        <aside className="sgrid__cta">
          <div className="sgrid__cta-copy">
            <h2 className="sgrid__cta-title">Not sure where to start?</h2>
            <p>
              Book a free call. Tell me where leads or admin slip through the cracks, and I will tell you which build fixes it first.
            </p>
          </div>
          <div className="sgrid__cta-actions">
            <Link to="/contact" className="sgrid__btn sgrid__btn--primary">
              <CalendarCheck size={16} weight="duotone" aria-hidden="true" />
              Book a free call
            </Link>
            <Link to="/projects" className="sgrid__btn sgrid__btn--ghost">
              See the proof first
              <ArrowRight size={14} weight="bold" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  )
}
