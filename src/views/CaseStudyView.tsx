import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  Flask,
  MagnifyingGlassPlus,
  SealCheck,
  User,
  XCircle,
} from '@/components/slab'
import Lightbox from '@/components/Lightbox'
import SectionNav, { type SectionNavItem } from '@/components/SectionNav'
import { caseStudies, findCaseStudy, shotAspect, type CaseStudy } from '@/data/case-studies'

/**
 * One case study, written for the client reading it: their problem first,
 * then what was built, the proof, and what changes for them. Every case study
 * uses the same order so two of them can be compared side by side.
 */

function useMeta(c: CaseStudy | undefined) {
  useEffect(() => {
    if (!c) return
    const prevTitle = document.title
    const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const prevDesc = desc?.content
    document.title = `${c.title} - Case Study | ${prevTitle}`
    if (desc) desc.content = c.outcome
    return () => {
      document.title = prevTitle
      if (desc && prevDesc !== undefined) desc.content = prevDesc
    }
  }, [c])
}

/* ---------- Sections ---------- */

/** The sections every case study has, in page order, for the sticky bar. */
const NAV_ITEMS: SectionNavItem[] = [
  { id: 'cs-problem', label: 'The problem' },
  { id: 'cs-solution', label: 'What I built' },
  { id: 'cs-before-after', label: 'Before & after' },
  { id: 'cs-proof', label: 'Proof' },
  { id: 'cs-testing', label: 'Testing' },
  { id: 'cs-benefits', label: 'What you get' },
]

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="cs-section__head">
      <span className="cs-eyebrow">{eyebrow}</span>
      <h2 className="cs-h2">{title}</h2>
    </header>
  )
}

export default function CaseStudyView() {
  const { slug } = useParams()
  const c = findCaseStudy(slug)
  useMeta(c)

  const [open, setOpen] = useState<number | null>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const shots = c ? [c.hero, ...c.proof] : []
  const close = useCallback(() => {
    setOpen(null)
    requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + shots.length) % shots.length)), [shots.length])
  const show = (i: number, el: HTMLElement) => {
    triggerRef.current = el
    setOpen(i)
  }

  if (!c) return <Navigate to="/projects" replace />

  const at = caseStudies.indexOf(c)
  const next = caseStudies[(at + 1) % caseStudies.length]

  return (
    <article className="cs" aria-labelledby="cs-title">
      <Link to="/projects" className="cs-back">
        <ArrowLeft size={14} weight="bold" aria-hidden="true" />
        All projects
      </Link>

      {/* ---------- Hero ---------- */}
      <header className="cs-hero">
        <div className="cs-hero__text">
          <div className="cs-hero__tags">
            <span className="cs-eyebrow">{c.problem}</span>
            {c.kind === 'client' ? (
              <span className="cs-kind cs-kind--client">
                <SealCheck size={13} weight="fill" aria-hidden="true" /> Client project
              </span>
            ) : (
              <span className="cs-kind">
                <Flask size={13} weight="duotone" aria-hidden="true" /> Sample build
              </span>
            )}
          </div>
          <h1 className="cs-title" id="cs-title">{c.title}</h1>
          <p className="cs-lede">{c.summary}</p>
          <dl className="cs-meta">
            <div>
              <dt>{c.kind === 'client' ? 'Client' : 'Sample business'}</dt>
              <dd>{c.business}</dd>
            </div>
            <div>
              <dt>Industry</dt>
              <dd>{c.industry}</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd className="cs-tools">
                {c.tools.map((t) => (
                  <span key={t.name} className="cs-tool">
                    {t.icon && <img src={t.icon} alt="" width={16} height={16} decoding="async" />}
                    {t.name}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
        <button
          type="button"
          className="cs-shot cs-hero__shot"
          style={{ aspectRatio: shotAspect(c.hero, 0.75, 2.4) }}
          onClick={(e) => show(0, e.currentTarget)}
          aria-label={`Enlarge: ${c.hero.alt}`}
        >
          <img src={c.hero.src} alt={c.hero.alt} width={c.hero.w} height={c.hero.h} fetchPriority="high" decoding="async" />
          <span className="cs-shot__zoom" aria-hidden="true">
            <MagnifyingGlassPlus size={16} weight="bold" />
          </span>
        </button>
      </header>

      {c.kind === 'sample' && (
        <p className="cs-note">
          <Flask size={15} weight="duotone" aria-hidden="true" />
          <span>
            <strong>Sample build.</strong> {c.business} is a fictional business I created to build and test this system end to end. Every contact shown is test data. The same build can be set up for your business.
          </span>
        </p>
      )}

      {/* ---------- Stats ---------- */}
      <ul className="cs-stats" aria-label="Results at a glance">
        {c.stats.map((s) => (
          <li key={s.label} className="cs-stat">
            <span className="cs-stat__value">{s.value}</span>
            <span className="cs-stat__label">{s.label}</span>
          </li>
        ))}
      </ul>

      {/* ---------- Sticky section bar: highlights the section being read ---------- */}
      <SectionNav items={NAV_ITEMS} label="Sections of this case study" resetKey={c.slug} />

      {/* ---------- Problem ---------- */}
      <section id="cs-problem" className="cs-section snav-target">
        <SectionHead eyebrow="The problem" title="What was going wrong" />
        <div className="cs-pains">
          {c.pains.map((p) => (
            <div key={p.title} className="cs-card">
              <XCircle size={18} weight="duotone" className="cs-card__icon cs-card__icon--bad" aria-hidden="true" />
              <h3 className="cs-h3">{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
        <div className="cs-fit">
          <span className="cs-fit__label">
            <User size={14} weight="bold" aria-hidden="true" /> Sounds familiar? This fits:
          </span>
          <ul>
            {c.fitFor.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Solution ---------- */}
      <section id="cs-solution" className="cs-section snav-target">
        <SectionHead eyebrow="The solution" title="What I built" />
        <div className="cs-split">
          <ul className="cs-built">
            {c.built.map((b) => (
              <li key={b}>
                <CheckCircle size={18} weight="duotone" aria-hidden="true" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <ol className="cs-steps" aria-label="How it works">
            {c.steps.map((s, i) => (
              <li key={s.title} className="cs-step">
                <span className="cs-step__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className="cs-step__body">
                  <span className="cs-step__title">{s.title}</span>
                  <span className="cs-step__text">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Before / after ---------- */}
      <section id="cs-before-after" className="cs-section snav-target">
        <SectionHead eyebrow="Before and after" title="What changes day to day" />
        <div className="cs-ba" role="table" aria-label="Before and after">
          <div className="cs-ba__row cs-ba__row--head" role="row">
            <span role="columnheader">Before</span>
            <span role="columnheader">After</span>
          </div>
          {c.beforeAfter.map((r) => (
            <div key={r.before} className="cs-ba__row" role="row">
              <span role="cell" className="cs-ba__before">
                <XCircle size={16} weight="duotone" aria-hidden="true" />
                {r.before}
              </span>
              <span role="cell" className="cs-ba__after">
                <CheckCircle size={16} weight="duotone" aria-hidden="true" />
                {r.after}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Proof ---------- */}
      <section id="cs-proof" className="cs-section snav-target">
        <SectionHead eyebrow="Proof" title="See it working" />
        <div className="cs-gallery">
          {c.proof.map((s, i) => (
            <figure key={s.src} className="cs-figure">
              <button
                type="button"
                className="cs-shot"
                style={{ aspectRatio: shotAspect(s) }}
                onClick={(e) => show(i + 1, e.currentTarget)}
                aria-label={`Enlarge: ${s.alt}`}
              >
                {/* Every screenshot shows whole, in a box of its own shape. */}
                <img src={s.src} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" />
                <span className="cs-shot__zoom" aria-hidden="true">
                  <MagnifyingGlassPlus size={16} weight="bold" />
                </span>
              </button>
              <figcaption>{s.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ---------- Testing ---------- */}
      <section id="cs-testing" className="cs-section snav-target">
        <SectionHead eyebrow="Testing" title="Tested before it reaches your customers" />
        <div className="cs-split">
          <p className="cs-testing">{c.testing.summary}</p>
          <ul className="cs-fixes">
            {c.testing.fixes.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Benefits ---------- */}
      <section id="cs-benefits" className="cs-section snav-target">
        <SectionHead eyebrow="For your business" title="What you get" />
        <div className="cs-benefits">
          {c.benefits.map((b) => (
            <div key={b.title} className="cs-card cs-card--good">
              <CheckCircle size={18} weight="duotone" className="cs-card__icon" aria-hidden="true" />
              <h3 className="cs-h3">{b.title}</h3>
              <p>{b.text}</p>
            </div>
          ))}
        </div>
        <p className="cs-human">
          <User size={16} weight="duotone" aria-hidden="true" />
          <span>
            <strong>What stays human:</strong> {c.human}
          </span>
        </p>
      </section>

      {/* ---------- CTA ---------- */}
      <aside className="cs-cta">
        <div>
          <h2 className="cs-cta__title">Want this for your business?</h2>
          <p>Book a free call. We will look at how leads and admin work today, and I will show you what can run on its own.</p>
        </div>
        <div className="cs-cta__actions">
          <Link to="/contact" className="cs-btn cs-btn--primary">
            Book a free call
            <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
          </Link>
          <Link to={`/projects/${next.slug}`} className="cs-btn">
            Next: {next.title}
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </Link>
        </div>
      </aside>

      {open !== null && <Lightbox shots={shots} index={open} onClose={close} onStep={step} />}
    </article>
  )
}
