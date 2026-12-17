import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarCheck, CursorClick, SealCheck, Flask } from '@/components/slab'
import { caseStudies, CASE_FILTERS, type CaseStudy } from '@/data/case-studies'
import { useIsPhone } from '@/hooks/useMediaQuery'

/**
 * Projects, as one viewport in Home's bento language: five case-study cards
 * and a booking card. Each card leads with the business problem it solves,
 * then the outcome, then the tools, and opens its own page at
 * /projects/:slug, so a case study can be sent to a client as a link.
 *
 * Desktop grid (4 x 2): the two wide cards carry their screenshot beside the
 * text; the rest stack it underneath.
 */
const WIDE = new Set(['event-ticketing-system', 'ai-lead-qualification'])

function Kind({ c }: { c: CaseStudy }) {
  return c.kind === 'client' ? (
    <span className="pcard__kind pcard__kind--client">
      <SealCheck size={12} weight="fill" aria-hidden="true" />
      Client project
    </span>
  ) : (
    <span className="pcard__kind">
      <Flask size={12} weight="duotone" aria-hidden="true" />
      Sample build
    </span>
  )
}

function CaseCard({ c }: { c: CaseStudy }) {
  const wide = WIDE.has(c.slug)
  return (
    <Link
      to={`/projects/${c.slug}`}
      className={`bento__card pcard${wide ? ' bento__card--wide pcard--wide' : ''}`}
      data-id={c.slug}
    >
      <span className="bento__head pcard__head">
        <span className="pcard__top">
          <span className="pcard__problem">{c.problem}</span>
          <Kind c={c} />
        </span>
        <span className="bento__title pcard__title">{c.title}</span>
        <span className="bento__desc pcard__desc">{c.outcome}</span>
        <span className="pcard__tools" aria-label={`Built with ${c.tools.map((t) => t.name).join(', ')}`}>
          {c.tools.map((t) =>
            t.icon ? (
              <span key={t.name} className="pcard__tool" title={t.name}>
                <img src={t.icon} alt="" width={16} height={16} decoding="async" />
              </span>
            ) : (
              <span key={t.name} className="pcard__tool pcard__tool--text">{t.name}</span>
            ),
          )}
        </span>
        <ArrowUpRight size={15} weight="bold" aria-hidden="true" className="bento__arrow" />
      </span>
      <span className="bento__media pcard__media" aria-hidden="true">
        <img
          src={c.card.src}
          alt=""
          loading="lazy"
          decoding="async"
          style={{ objectPosition: c.card.position ?? '50% 0%' }}
        />
      </span>
    </Link>
  )
}

export default function ProjectsGrid() {
  const phone = useIsPhone()
  const [cat, setCat] = useState<CaseStudy['cat'] | 'all'>('all')
  const shown = caseStudies.filter((c) => !phone || cat === 'all' || c.cat === cat)

  return (
    <section className="pgrid" aria-labelledby="projects-title">
      <header className="pgrid__head">
        <span className="pgrid__eyebrow">Projects</span>
        <h1 className="pgrid__title" id="projects-title">
          Automations that answer, follow up and organize for you.
        </h1>
        <p className="pgrid__lede">
          Each case study shows the business problem, what I built, the proof it works, and what changes for you.
        </p>
      </header>

      {phone && (
        <div className="pfilter" role="group" aria-label="Filter projects">
          {CASE_FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className="pfilter__btn"
              aria-pressed={cat === f.key}
              onClick={() => setCat(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      <div className="home__glass pgrid__glass">
        <span className="pgrid__hint" aria-hidden="true">
          <CursorClick size={14} weight="duotone" />
          Open a card for the full case study
        </span>
        <div className="bento bento--projects">
          {shown.map((c) => (
            <CaseCard key={c.slug} c={c} />
          ))}
          <Link to="/contact" className="bento__card pcard pcard--cta">
            <span className="pcard__cta-icon" aria-hidden="true">
              <CalendarCheck size={22} weight="duotone" />
            </span>
            <span className="bento__title pcard__title">Your business next</span>
            <span className="bento__desc pcard__desc">
              Tell me where leads or admin slip through the cracks. I will map the fix with you on a free call.
            </span>
            <span className="pcard__cta-btn">
              Book a free call
              <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
