import type React from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  FolderOpen,
  User,
  Robot,
  Medal,
  Stack,
  Quotes,
  ChatsCircle,
  Sparkle,
  AddressBook,
  HandWaving,
  Ticket,
  SealCheck,
  ChartLineUp,
  Article,
  BellRinging,
  FlowArrow,
  ShieldCheck,
  Scales,
  UserCheck,
  Timer,
} from '@/components/slab'
import { profile } from '@/data/profile'
import { FEATURES } from '@/data/features'
import { HEADLINE_RESULTS, PROJECT_RESULTS } from '@/data/results'

/**
 * Home's showcase: one card per rail view, each an index of what that view
 * holds, each built from content the portfolio already ships. Every card is
 * a link. Nothing here invents a fact - the funnels, the tools, the clients
 * and the credentials are the same records the views render in full.
 *
 * Motion is transform-only on a clipped inner track, so a card never adds
 * height and Home stays a single viewport.
 */

/** One screenshot per case study on /projects, each with a short tag. */
const PROJECT_SHOTS = [
  { src: '/images/projects/rock-rakan/landing-card.webp', tag: 'Event ticketing' },
  { src: '/images/projects/ai-lead-qualification/make-scenario-card.webp', tag: 'AI lead scoring' },
  { src: '/images/projects/lead-to-appointment/pipeline-board-card.webp', tag: 'Lead to booking' },
  { src: '/images/projects/real-estate-crm/dashboard-card.webp', tag: 'CRM dashboard' },
  { src: '/images/projects/client-onboarding/make-scenario-card.webp', tag: 'Client onboarding' },
]

/** The five services on /services, in the same order. Each note is the
 *  outcome, so the card reads as results rather than a menu. */
const OFFERS = [
  { Icon: Sparkle, title: 'AI Lead Qualification', note: 'Your best leads, called first' },
  { Icon: AddressBook, title: 'CRM Setup & Cleanup', note: 'Every lead has an owner' },
  { Icon: ChatsCircle, title: 'Lead Follow-Up & Booking', note: 'Reply in seconds, book more calls' },
  { Icon: HandWaving, title: 'Client Onboarding', note: 'One click, files ready' },
  { Icon: Ticket, title: 'Funnels, Payments & Tickets', note: 'Paid and confirmed in minutes' },
] as const

const CLIENTS = [
  { name: 'Client Name 1', role: 'PLACEHOLDER - your role for them', work: 'Tag · Tag · Tag', logo: '/placeholders/logo.svg' },
  { name: 'Client Name 2', role: 'PLACEHOLDER - your role for them', work: 'Tag · Tag · Tag', logo: '/placeholders/logo.svg' },
  { name: 'Client Name 3', role: 'PLACEHOLDER - your role for them', work: 'Tag · Tag · Tag' },
]

// Three photos of you, fanned (profile.about.fanSrcs). Small copies are fine - the fan shows them under 100px.
const PHOTOS = profile.about.fanSrcs

/** What the AI Lead Qualification build actually does, as two chip rows:
 *  what the AI handles, then the guardrails around it. Every item is in the
 *  case study at /projects/ai-lead-qualification. */
const AI_ROWS = [
  [
    { Icon: Sparkle, name: 'Lead scoring 0–100' },
    { Icon: Article, name: 'AI summary on every contact' },
    { Icon: BellRinging, name: 'Hot-lead alerts' },
    { Icon: FlowArrow, name: 'Smart routing' },
  ],
  [
    { Icon: ShieldCheck, name: 'Prompt-injection guard' },
    { Icon: Scales, name: 'Fair-housing check' },
    { Icon: UserCheck, name: 'Human review fallback' },
    { Icon: Timer, name: '10-min watchdog' },
  ],
]

function CardHead({
  Icon,
  title,
  desc,
  children,
}: {
  Icon: typeof FolderOpen
  title: string
  desc: string
  /** Optional extra line under the description, e.g. proof chips. */
  children?: React.ReactNode
}) {
  return (
    <header className="bento__head">
      <span className="bento__label">
        <span className="bento__icon">
          <Icon size={20} weight="fill" aria-hidden="true" />
        </span>
        <h3 className="bento__title">{title}</h3>
      </span>
      <p className="bento__desc">{desc}</p>
      {children}
      <ArrowUpRight size={15} weight="bold" aria-hidden="true" className="bento__arrow" />
    </header>
  )
}

/** Results card: verified numbers drifting up a clipped column, in the
 *  Testimonials card's frame (bento__card--quotes / bento__reviews). */
const RESULT_ROWS = [
  ...HEADLINE_RESULTS.map((r) => ({ value: r.value, label: r.label, project: r.project })),
  ...PROJECT_RESULTS.flatMap((p) => p.results.slice(0, 1).map((r) => ({ ...r, project: p.project }))),
]

function ResultsCard() {
  return (
    <Link to="/results" className="bento__card bento__card--quotes">
      <CardHead Icon={ChartLineUp} title="Results" desc="Verified in testing, not promised. Every number links to a case study." />
      <div className="bento__media bento__reviews" aria-hidden="true">
        <div className="bento__reviews-track">
          {[...RESULT_ROWS, ...RESULT_ROWS].map((r, i) => (
            <span key={i} className="bento__review">
              <span className="bento__result-value">{r.value}</span>
              <span className="bento__result-label">{r.label}</span>
              <span className="bento__review-work">{r.project}</span>
            </span>
          ))}
        </div>
      </div>
    </Link>
  )
}

export default function HomeBento() {
  return (
    <nav className="bento" aria-label="Explore the portfolio">
      {/* Projects: a screenshot from each case study drifts upward on a looped track. */}
      <Link to="/projects" className="bento__card bento__card--projects">
        <CardHead Icon={FolderOpen} title="Projects" desc="Real GoHighLevel builds: ticketing, AI lead scoring, CRM and onboarding. Each one with a full case study.">
          {/* Counts from src/data/case-studies.ts: 18 AI tests + 15 CRM tests, all passed. */}
          <ul className="bento__facts" role="list">
            <li>5 case studies</li>
            <li>1 client project</li>
            <li>33 tests passed</li>
          </ul>
        </CardHead>
        <div className="bento__media bento__reel" aria-hidden="true">
          <div className="bento__reel-track">
            {[...PROJECT_SHOTS, ...PROJECT_SHOTS].map((shot, i) => (
              <span key={i} className="bento__shot">
                <img src={shot.src} alt="" loading="lazy" decoding="async" />
                <span className="bento__shot-tag">{shot.tag}</span>
              </span>
            ))}
          </div>
        </div>
      </Link>

      {/* About: a fanned stack of photos. */}
      <Link to="/about" className="bento__card bento__card--about">
        <CardHead Icon={User} title="About" desc="2 years inside day-to-day operations. Now I automate them." />
        <div className="bento__media bento__fan" aria-hidden="true">
          {PHOTOS.map((src, i) => (
            <span key={src} className="bento__photo" style={{ ['--i' as string]: i }}>
              <img src={src} alt="" loading="lazy" decoding="async" />
            </span>
          ))}
        </div>
      </Link>

      {/* AI builds: what the AI lead build does, two chip rows scrolling
          against each other, with its two strongest numbers underneath. */}
      <Link to="/projects/ai-lead-qualification" className="bento__card bento__card--ai">
        <CardHead Icon={Robot} title="AI Builds" desc="Claude AI that scores and routes every lead. People make the final call." />
        <div className="bento__media bento__chips" aria-hidden="true">
          {AI_ROWS.map((row, r) => (
            <div key={r} className="bento__chip-row" data-dir={r ? 'right' : 'left'}>
              <div className="bento__chip-track">
                {[...row, ...row].map((n, i) => (
                  <span key={`${n.name}-${i}`} className="bento__chip">
                    <n.Icon size={15} weight="duotone" />
                    {n.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <span className="bento__ai-proof">
          <span><b>18/18</b> tests passed</span>
          <span><b>&lt;1¢</b> per lead</span>
        </span>
      </Link>

      {/* Credentials: the badge that matters, on its plate. */}
      <Link to="/about" className="bento__card bento__card--creds">
        <CardHead
          Icon={Medal}
          title="Credentials"
          desc="Marketing Automation Foundations, Simplilearn SkillUp (Nov 2026)."
        />
        <div className="bento__media bento__badge" aria-hidden="true">
          <span className="bento__badge-ring">
            <img
              className="bento__badge-seal"
              src="/certificates/simplilearn-seal.png"
              alt=""
              width={72}
              height={72}
            />
          </span>
          <span className="bento__badge-tag">
            <SealCheck size={14} weight="fill" />
            Marketing Automation
          </span>
        </div>
      </Link>

      {/* Services: the five offers as a compact index. */}
      <Link to="/services" className="bento__card bento__card--services">
        <CardHead Icon={Stack} title="Services" desc="GoHighLevel automations for real estate teams. Also agencies, consultants and event organizers." />
        <ul className="bento__media bento__offers" role="list">
          {OFFERS.map(({ Icon, title, note }, i) => (
            <li key={title} className="bento__offer" style={{ '--i': i } as React.CSSProperties}>
              <span className="bento__offer-tile">
                <Icon size={15} weight="duotone" aria-hidden="true" />
              </span>
              <span className="bento__offer-text">
                <span className="bento__offer-title">{title}</span>
                <span className="bento__offer-note">{note}</span>
              </span>
              <span className="bento__offer-num" aria-hidden="true">
                0{i + 1}
              </span>
            </li>
          ))}
        </ul>
      </Link>

      {/* Testimonials is on standby (data/features.ts). Until it is switched
          back on, the Results card takes its slot in the same frame. */}
      {FEATURES.testimonials ? (
        <>
          {/* Testimonials: client cards drifting up a clipped column. */}
          <Link to="/testimonials" className="bento__card bento__card--quotes">
            <CardHead Icon={Quotes} title="Testimonials" desc="PLACEHOLDER - one line on your clients." />
            <div className="bento__media bento__reviews" aria-hidden="true">
              <div className="bento__reviews-track">
                {[...CLIENTS, ...CLIENTS].map((c, i) => (
                  <span key={i} className="bento__review">
                    <span className="bento__review-top">
                      {c.logo ? (
                        <img src={c.logo} alt="" width={18} height={18} />
                      ) : (
                        <Quotes size={14} weight="fill" />
                      )}
                      <b>{c.name}</b>
                    </span>
                    <span className="bento__review-role">{c.role}</span>
                    <span className="bento__review-work">{c.work}</span>
                  </span>
                ))}
              </div>
            </div>
          </Link>
        </>
      ) : (
        <ResultsCard />
      )}
    </nav>
  )
}
