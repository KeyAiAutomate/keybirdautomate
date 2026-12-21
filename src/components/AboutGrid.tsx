import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, MagnifyingGlassPlus, MapPin, X } from '@/components/slab'
import { profile } from '@/data/profile'
import IntroVideo from './IntroVideo'

/**
 * AboutGrid - the About view as a fixed viewport.
 *
 * One glass sheet, two columns: who you are on the left, the illustration
 * on the right. Sized to the panel, so nothing here scrolls.
 *
 * The left column is a ladder, not a paragraph block: one display statement,
 * one line of context, then the four things you do - each carrying the marks
 * of the tools it is built with. The tools are the proof, so they are the
 * visual. Swap the marks below for your own (any square SVG/PNG in public/).
 */

// Tool logos for the four roles below. General tools live in
// public/icons/tools/, AI tools and older template logos in public/icons/ai/.
/** Community / affiliation row in the facts bar. Hidden until there is one. */
const SHOW_AFFILIATION = false

const GHL = { src: '/icons/gohighlevel.png', name: 'GoHighLevel' }
const MAKE = { src: '/icons/tools/make.svg', name: 'Make' }
const ZAPIER = { src: '/icons/ai/zapier.svg', name: 'Zapier' }
const N8N = { src: '/icons/ai/n8n.svg', name: 'n8n' }
const WEBHOOKS = { src: '/icons/tools/webhooks.svg', name: 'Webhooks' }
const GSHEETS = { src: '/icons/tools/google-sheets.svg', name: 'Google Sheets' }
const AIRTABLE = { src: '/icons/tools/airtable.svg', name: 'Airtable' }
const GCALENDAR = { src: '/icons/tools/google-calendar.svg', name: 'Google Calendar' }
const ZOOM = { src: '/icons/tools/zoom.svg', name: 'Zoom' }
const WORDPRESS = { src: '/icons/tools/wordpress.svg', name: 'WordPress' }
const CLOUDFLARE = { src: '/icons/ai/cloudflare.svg', name: 'Cloudflare' }
const DNS = { src: '/icons/tools/dns.svg', name: 'DNS' }
const META = { src: '/icons/tools/meta.svg', name: 'Meta Business Suite' }
const CANVA = { src: '/icons/tools/canva.svg', name: 'Canva' }
const CLAUDE = { src: '/icons/ai/claude-color.svg', name: 'Claude' }
const CODEX = { src: '/icons/ai/codex.svg', name: 'Codex' }

type Capability = {
  index: string
  title: string
  marks: { src: string; name: string }[]
}

const CAPABILITIES: Capability[] = [
  {
    index: '01',
    title: 'GHL Implementation',
    marks: [CLOUDFLARE, WORDPRESS, GCALENDAR, ZOOM],
  },
  {
    index: '02',
    title: 'CRM & Automation',
    marks: [GHL, MAKE, ZAPIER, N8N, GSHEETS, AIRTABLE, WEBHOOKS],
  },
  {
    index: '03',
    title: 'Technical Support',
    marks: [GHL, WORDPRESS, CLOUDFLARE, DNS, META, CODEX],
  },
  {
    index: '04',
    title: 'Marketing Automation',
    marks: [GHL, MAKE, ZAPIER, META, CANVA, CLAUDE],
  },
]

const CERT = {
  src: '/certificates/marketing-automation-foundations.png',
  pdf: '/certificates/marketing-automation-foundations.pdf',
  alt: 'Simplilearn SkillUp certificate of completion: Marketing Automation Foundations, awarded to Keybird N. Evasco on 22 November 2026, certificate code 11066570.',
  caption: 'Marketing Automation Foundations · Simplilearn SkillUp · 22 Nov 2026 · Code 11066570',
  w: 1754,
  h: 1240,
}

/** The certificate, shown on the page over a dimmed backdrop. Reuses the case-study lightbox styles. */
function CertLightbox({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => closeRef.current?.focus())
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return createPortal(
    <div
      className="cs-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Marketing Automation Foundations certificate"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <button ref={closeRef} type="button" className="cs-lightbox__btn cs-lightbox__close" onClick={onClose} aria-label="Close">
        <X size={18} weight="bold" />
      </button>
      <figure className="cs-lightbox__figure agrid__cert-figure">
        <div className="cs-lightbox__scroll">
          <img src={CERT.src} alt={CERT.alt} width={CERT.w} height={CERT.h} />
        </div>
        <figcaption>
          {CERT.caption} ·{' '}
          <a className="agrid__cert-pdf" href={CERT.pdf} target="_blank" rel="noopener">
            Open PDF
          </a>
        </figcaption>
      </figure>
    </div>,
    document.body,
  )
}

export default function AboutGrid() {
  const [certOpen, setCertOpen] = useState(false)

  return (
    <section className="pgrid agrid" aria-labelledby="about-title">
      <header className="pgrid__head">
        <span className="pgrid__eyebrow">About</span>
        <h1 className="pgrid__title" id="about-title">
          {`Hi, I’m ${profile.firstName}.`}
        </h1>
        <p className="pgrid__lede">
          I’m a GoHighLevel automation specialist for real estate teams. I build the systems that answer, score and follow up on every lead, so nobody on your team has to remember to. Also building for agencies, consultants and event organizers.
        </p>
      </header>

      <div className="home__glass agrid__glass">
        <div className="agrid__copy">
          <p className="agrid__lead">
            I’ve done the admin work. Now I automate it.
            <span> So no lead waits and no client gets forgotten.</span>
          </p>

          <p className="agrid__note">
            <strong>Keybird Evasco</strong> — GoHighLevel Automation Specialist for Real Estate Teams
            <br />
            I spent 2 years supporting businesses with their day-to-day operations. That’s
            why I build automations around
            how your team actually works, then test every path before a real lead touches it.
          </p>

          <ul className="agrid__caps" role="list">
            {CAPABILITIES.map((c) => (
              <li key={c.index} className="agrid__cap">
                <span className="agrid__cap-marks">
                  {c.marks.map((m, i) => (
                    <span
                      key={m.name}
                      className="agrid__mark"
                      style={{ '--i': c.marks.length - i } as CSSProperties}
                    >
                      <img src={m.src} alt={m.name} loading="lazy" decoding="async" />
                    </span>
                  ))}
                </span>
                <span className="agrid__cap-title">{c.title}</span>
                <span className="agrid__cap-index" aria-hidden="true">
                  {c.index}
                </span>
              </li>
            ))}
          </ul>

          {/* One plate, two cells sharing a mark / title / meta anatomy. */}
          <div className="agrid__bar">
            <button
              type="button"
              className="agrid__cell agrid__cell--btn"
              onClick={() => setCertOpen(true)}
              aria-haspopup="dialog"
              aria-label="View the Marketing Automation Foundations certificate"
            >
              <span className="agrid__cell-mark agrid__cell-mark--img">
                <img
                  className="agrid__cell-seal"
                  src="/certificates/simplilearn-seal.png"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="agrid__cell-copy">
                <span className="agrid__cell-title">Marketing Automation Foundations</span>
                <span className="agrid__cell-meta">Simplilearn • ID 11066570</span>
              </span>
              <MagnifyingGlassPlus className="agrid__cell-go" size={15} weight="bold" aria-hidden="true" />
            </button>

            <span className="agrid__cell">
              <span className="agrid__cell-mark">
                <MapPin size={16} weight="fill" aria-hidden="true" />
              </span>
              <span className="agrid__cell-copy">
                <span className="agrid__cell-title">{profile.location}</span>
                <span className="agrid__cell-meta">GMT +8 • US hours</span>
              </span>
            </span>

            {/* Reserved: community / affiliation row. Flip SHOW_AFFILIATION and
                fill in the name, role and link when there is one to show. */}
            {SHOW_AFFILIATION && (
            <a className="agrid__cell agrid__cell--wide" href="#">
              <span className="agrid__cell-mark agrid__cell-mark--plain">
                <img src="/placeholders/logo.svg" alt="" loading="lazy" decoding="async" />
              </span>
              <span className="agrid__cell-copy">
                <span className="agrid__cell-title">Community or affiliation</span>
                <span className="agrid__cell-meta">Your role there</span>
              </span>
              <ArrowUpRight className="agrid__cell-go" size={15} weight="bold" aria-hidden="true" />
            </a>
            )}
          </div>
        </div>

        <div className="agrid__portrait">
          <img
            src={profile.about.photoSrc}
            alt={profile.about.photoAlt}
            loading="eager"
            decoding="async"
            width={400}
            height={400}
          />
        </div>
      </div>
      <IntroVideo />
      {certOpen && <CertLightbox onClose={() => setCertOpen(false)} />}
    </section>
  )
}
