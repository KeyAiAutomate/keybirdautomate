import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CalendarCheck, CheckCircle, Flask, SealCheck } from '@/components/slab'
import { HEADLINE_RESULTS, METHOD, PROJECT_RESULTS } from '@/data/results'

/**
 * ResultsGrid - /results, standing in for Testimonials (see data/features.ts).
 *
 * Proof instead of praise: four headline numbers, the results from each build
 * with a link to its case study, and how the numbers were measured. Uses the
 * case-study page's layout and type (styles/case-study.css) so the two read
 * as one system; results.css adds only what is new here.
 */
export default function ResultsGrid() {
  useEffect(() => {
    const prev = document.title
    document.title = `Results - ${prev}`
    return () => {
      document.title = prev
    }
  }, [])

  return (
    <article className="cs rs" aria-labelledby="results-title">
      <header className="rs-head">
        <span className="cs-eyebrow">Results</span>
        <h1 className="cs-title" id="results-title">
          Proof you can check, not promises.
        </h1>
        <p className="cs-lede">
          These are results from my builds, measured during testing and written down in each project’s report. Every number links to the case study that shows it.
        </p>
      </header>

      {/* ---------- Headline numbers ---------- */}
      <ul className="rs-hero" role="list" aria-label="Headline results">
        {HEADLINE_RESULTS.map((r) => (
          <li key={r.label} className="rs-big">
            <span className="rs-big__value">{r.value}</span>
            <span className="rs-big__label">{r.label}</span>
            <p className="rs-big__detail">{r.detail}</p>
            <Link to={`/projects/${r.slug}`} className="rs-source">
              {r.project}
              <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      {/* ---------- By project ---------- */}
      <section className="cs-section">
        <header className="cs-section__head">
          <span className="cs-eyebrow">By project</span>
          <h2 className="cs-h2">What each build delivers</h2>
        </header>
        <div className="rs-projects">
          {PROJECT_RESULTS.map((p) => (
            <Link key={p.slug} to={`/projects/${p.slug}`} className="rs-project">
              <span className="rs-project__top">
                <span className="rs-project__name">{p.project}</span>
                {p.kind === 'client' ? (
                  <span className="cs-kind cs-kind--client">
                    <SealCheck size={12} weight="fill" aria-hidden="true" /> Client project
                  </span>
                ) : (
                  <span className="cs-kind">
                    <Flask size={12} weight="duotone" aria-hidden="true" /> Sample build
                  </span>
                )}
              </span>
              <ul className="rs-project__list" role="list">
                {p.results.map((r) => (
                  <li key={r.label}>
                    <span className="rs-project__value">{r.value}</span>
                    <span className="rs-project__label">{r.label}</span>
                  </li>
                ))}
              </ul>
              <span className="rs-project__link">
                Read the case study
                <ArrowRight size={13} weight="bold" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Method ---------- */}
      <section className="cs-section">
        <header className="cs-section__head">
          <span className="cs-eyebrow">How it was measured</span>
          <h2 className="cs-h2">Tested like your customers are on the other end</h2>
        </header>
        <div className="cs-benefits">
          {METHOD.map((m) => (
            <div key={m.title} className="cs-card cs-card--good">
              <CheckCircle size={18} weight="duotone" className="cs-card__icon" aria-hidden="true" />
              <h3 className="cs-h3">{m.title}</h3>
              <p>{m.body}</p>
            </div>
          ))}
        </div>
        <p className="cs-note rs-honest">
          <Flask size={15} weight="duotone" aria-hidden="true" />
          <span>
            <strong>Honest by design.</strong> Four of the five builds are samples on fictional businesses, made to build and test each system end to end. That is why you see test results here, not revenue claims.
          </span>
        </p>
      </section>

      {/* ---------- CTA ---------- */}
      <aside className="cs-cta">
        <div>
          <h2 className="cs-cta__title">Want results like these in your business?</h2>
          <p>Book a free call. I will show you which build fits your biggest leak, and how it would be tested before it goes live.</p>
        </div>
        <div className="cs-cta__actions">
          <Link to="/contact" className="cs-btn cs-btn--primary">
            <CalendarCheck size={15} weight="duotone" aria-hidden="true" />
            Book a free call
          </Link>
          <Link to="/services" className="cs-btn">
            See the services
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </Link>
        </div>
      </aside>
    </article>
  )
}
