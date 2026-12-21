import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckCircle, Flask, Info, Lightbulb, MagnifyingGlassPlus, PlayCircle, Wrench } from '@/components/slab'
import Lightbox from '@/components/Lightbox'
import type { Shot } from '@/data/case-studies'
import { LESSONS, MODULES, SHOWCASE_HERO, SHOWCASE_LIMIT, SHOWCASE_STATS, SHOWCASE_TOOLS } from '@/data/showcase'

/**
 * ShowcaseGrid - the /showcase view: the GoHighLevel work I did hands-on,
 * one section per area (setup, funnel, workflows, Conversation AI, CRM,
 * snapshots, AI + Make, troubleshooting). Content lives in data/showcase.ts.
 * It reuses the case study styles (styles/case-study.css), plus a few
 * .sc-* rules in styles/showcase.css.
 */

/** Every screenshot on the page, in order, so the lightbox can step through all of them. */
const ALL_SHOTS: Shot[] = [SHOWCASE_HERO, ...MODULES.flatMap((m) => m.shots)]

/**
 * Which module is being read: the last one whose top has passed a line a
 * third of the way down the screen. Null above the first module.
 */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    const visible = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id)
          else visible.delete(e.target.id)
        }
        // The band is a thin line near the top; the first module in it wins.
        const first = ids.find((id) => visible.has(id))
        if (first) setActive(first)
        else if (els[0] && els[0].getBoundingClientRect().top > window.innerHeight * 0.33) setActive(null)
      },
      { rootMargin: '-33% 0px -66% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])
  return active
}

const SECTION_IDS = MODULES.map((m) => `sc-${m.id}`)

export default function ShowcaseGrid() {
  const active = useActiveSection(SECTION_IDS)
  const navRef = useRef<HTMLElement>(null)

  // On phones the bar scrolls sideways: keep the highlighted link in view.
  useEffect(() => {
    const nav = navRef.current
    const link = active ? nav?.querySelector<HTMLElement>(`[href="#${active}"]`) : null
    if (!nav || !link) return
    const left = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2
    nav.scrollTo({ left, behavior: 'smooth' })
  }, [active])

  const [open, setOpen] = useState<number | null>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const close = useCallback(() => {
    setOpen(null)
    requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + ALL_SHOTS.length) % ALL_SHOTS.length)), [])
  const show = (shot: Shot, el: HTMLElement) => {
    triggerRef.current = el
    setOpen(ALL_SHOTS.indexOf(shot))
  }

  return (
    <article className="cs sc" aria-labelledby="showcase-title">
      {/* ---------- Hero ---------- */}
      <header className="cs-hero">
        <div className="cs-hero__text">
          <div className="cs-hero__tags">
            <span className="cs-eyebrow">Showcase</span>
            <span className="cs-kind">
              <Flask size={13} weight="duotone" aria-hidden="true" /> Hands-on GoHighLevel work
            </span>
          </div>
          <h1 className="cs-title" id="showcase-title">
            What I built in GoHighLevel, and what I fixed along the way.
          </h1>
          <p className="cs-lede">
            Over 16 days I built two real estate CRMs in GoHighLevel, from an empty sub-account to workflows, a chat bot, a snapshot and AI lead scoring. Every part was tested with test leads, and every problem I found is written down below with its fix.
          </p>
          <dl className="cs-meta">
            <div>
              <dt>Practice businesses</dt>
              <dd>Oakridge Realty · Crestline Realty Group</dd>
            </div>
            <div>
              <dt>When</dt>
              <dd>Nov 24 – Dec 9, 2026</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd className="cs-tools">
                {SHOWCASE_TOOLS.map((t) => (
                  <span key={t.name} className="cs-tool">
                    {t.icon && <img src={t.icon} alt="" width={16} height={16} decoding="async" />}
                    {t.name}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
        <button type="button" className="cs-shot cs-hero__shot" onClick={(e) => show(SHOWCASE_HERO, e.currentTarget)} aria-label={`Enlarge: ${SHOWCASE_HERO.alt}`}>
          <img src={SHOWCASE_HERO.src} alt={SHOWCASE_HERO.alt} width={SHOWCASE_HERO.w} height={SHOWCASE_HERO.h} fetchPriority="high" decoding="async" />
          <span className="cs-shot__zoom" aria-hidden="true">
            <MagnifyingGlassPlus size={16} weight="bold" />
          </span>
        </button>
      </header>

      <p className="cs-note">
        <Flask size={15} weight="duotone" aria-hidden="true" />
        <span>
          <strong>Practice builds.</strong> Oakridge Realty, Crestline Realty Group and Harborview Home Group are fictional businesses I set up in my own GoHighLevel account. Every contact shown is test data. The same builds can be set up in your account.
        </span>
      </p>

      {/* ---------- Stats ---------- */}
      <ul className="cs-stats" aria-label="The trial at a glance">
        {SHOWCASE_STATS.map((s) => (
          <li key={s.label} className="cs-stat">
            <span className="cs-stat__value">{s.value}</span>
            <span className="cs-stat__label">{s.label}</span>
          </li>
        ))}
      </ul>

      {/* ---------- Sticky section bar: highlights the section being read ---------- */}
      <nav ref={navRef} className="sc-index" aria-label="Sections on this page">
        {MODULES.map((m) => (
          <a
            key={m.id}
            href={`#sc-${m.id}`}
            className={`sc-index__link${active === `sc-${m.id}` ? ' is-active' : ''}`}
            aria-current={active === `sc-${m.id}` ? 'location' : undefined}
          >
            <span aria-hidden="true">{m.index}</span>
            {m.nav}
          </a>
        ))}
      </nav>

      {/* ---------- Modules ---------- */}
      {MODULES.map((m) => (
        <section key={m.id} id={`sc-${m.id}`} className="cs-section sc-module" aria-labelledby={`sc-${m.id}-title`}>
          <header className="cs-section__head">
            <span className="cs-eyebrow">
              {m.index} · {m.area}
            </span>
            <h2 className="cs-h2" id={`sc-${m.id}-title`}>
              {m.title}
            </h2>
            <p className="cs-lede">{m.summary}</p>
          </header>

          <div className="cs-split">
            <div className="sc-col">
              <h3 className="sc-col__label">
                <CheckCircle size={15} weight="duotone" aria-hidden="true" /> What I built
              </h3>
              <ul className="cs-built">
                {m.did.map((d) => (
                  <li key={d}>
                    <CheckCircle size={18} weight="duotone" aria-hidden="true" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="sc-col">
              <h3 className="sc-col__label">
                <Wrench size={15} weight="duotone" aria-hidden="true" /> {m.id === 'troubleshooting' ? 'How I check' : 'What I caught and fixed'}
              </h3>
              <ul className="cs-fixes">
                {m.fixed.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className={`cs-gallery${m.shots.length === 1 ? ' sc-gallery--one' : ''}`}>
            {m.shots.map((s) => (
              <figure key={s.src} className="cs-figure">
                <button type="button" className="cs-shot" onClick={(e) => show(s, e.currentTarget)} aria-label={`Enlarge: ${s.alt}`}>
                  {/* Tall pages and workflows crop from the top; everything else shows whole. */}
                  <img src={s.src} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" className={s.w / s.h < 0.75 ? undefined : 'is-whole'} />
                  <span className="cs-shot__zoom" aria-hidden="true">
                    <MagnifyingGlassPlus size={16} weight="bold" />
                  </span>
                </button>
                <figcaption>{s.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}

      {/* ---------- Lessons ---------- */}
      <section className="cs-section">
        <header className="cs-section__head">
          <span className="cs-eyebrow">What it taught me</span>
          <h2 className="cs-h2">How I work because of it</h2>
        </header>
        <div className="cs-split">
          <ul className="cs-fixes">
            {LESSONS.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <div className="sc-col">
            <p className="cs-human">
              <Lightbulb size={16} weight="duotone" aria-hidden="true" />
              <span>
                <strong>Tested, not assumed.</strong> Every test above has a written record of what should happen, what did happen and any fix I made.
              </span>
            </p>
            <p className="cs-human">
              <Info size={16} weight="duotone" aria-hidden="true" />
              <span>
                <strong>One honest limit:</strong> {SHOWCASE_LIMIT}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <aside className="cs-cta">
        <div>
          <h2 className="cs-cta__title">Want this built in your account?</h2>
          <p>Book a free call. We will look at how leads come in today, and I will show you which part to automate first.</p>
        </div>
        <div className="cs-cta__actions">
          <Link to="/contact" className="cs-btn cs-btn--primary">
            Book a free call
            <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
          </Link>
          <Link to="/videos" className="cs-btn">
            <PlayCircle size={14} weight="bold" aria-hidden="true" />
            Watch the walkthroughs
          </Link>
        </div>
      </aside>

      {open !== null && <Lightbox shots={ALL_SHOTS} index={open} onClose={close} onStep={step} />}
    </article>
  )
}
