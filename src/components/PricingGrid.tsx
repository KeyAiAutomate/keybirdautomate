import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Check,
  CheckCircle,
  Info,
  ShieldCheck,
  X,
} from '@/components/slab'
import {
  TIERS,
  SINGLES,
  CARE,
  PROMISES,
  COMPARE,
  NOT_INCLUDED,
  PRICING_FAQS,
  usd,
  type Billing,
  type Tier,
} from '@/data/pricing'

/**
 * PricingGrid - the Pricing view.
 *
 * Top to bottom, in the order a buyer decides:
 *   1. three packages with a pay-in-full / split toggle, the middle one lifted
 *   2. the promises that take the risk away
 *   3. what the same job costs done another way (the anchor)
 *   4. single services, for one fix
 *   5. monthly care
 *   6. a few pricing questions, then one call to action
 *
 * All numbers and copy live in src/data/pricing.ts, which also explains the
 * pricing psychology behind the layout.
 */

function TierCard({ tier, billing }: { tier: Tier; billing: Billing }) {
  const full = billing === 'full'
  const saved = tier.separately ? tier.separately - tier.price : 0
  const splitTotal = tier.split.count * tier.split.each

  return (
    <li className={`prc__tier${tier.featured ? ' prc__tier--featured' : ''}`}>
      {tier.badge && <span className="prc__badge">{tier.badge}</span>}

      <h3 className="prc__tier-name">{tier.name}</h3>
      <p className="prc__tier-tagline">{tier.tagline}</p>

      <div className="prc__price" aria-live="polite">
        {full && tier.separately && (
          <s className="prc__was" aria-label={`${usd(tier.separately)} if bought separately`}>
            {usd(tier.separately)}
          </s>
        )}
        <span className="prc__amount">{usd(full ? tier.price : tier.split.each)}</span>
        <span className="prc__unit">
          {full ? (
            <>one-time<br />USD</>
          ) : (
            <>× {tier.split.count}<br />monthly</>
          )}
        </span>
      </div>
      <p className="prc__price-note">
        {full
          ? saved > 0
            ? <>You save <b>{usd(saved)}</b> vs. buying each service on its own</>
            : <>Pay once. The system is yours to keep.</>
          : <>{usd(splitTotal)} total. Pay in full and save {usd(splitTotal - tier.price)}</>}
      </p>

      <p className="prc__tier-desc">{tier.description}</p>

      <ul className="prc__features" role="list">
        {tier.features.map((f) => (
          <li key={f.label} className={`prc__feature${f.included ? '' : ' prc__feature--off'}`}>
            <span className="prc__mark" aria-hidden="true">
              {f.included ? <Check size={11} weight="bold" /> : <X size={11} weight="bold" />}
            </span>
            <span>
              <span className="sr-only">{f.included ? 'Included: ' : 'Not included: '}</span>
              {f.label}
            </span>
          </li>
        ))}
      </ul>

      <p className="prc__support">
        <ShieldCheck size={15} weight="duotone" aria-hidden="true" />
        {tier.support}
      </p>

      <Link
        to={`/contact?package=${tier.id}`}
        className={`prc__cta${tier.featured ? ' prc__cta--featured' : ''}`}
      >
        {tier.cta}
        <ArrowRight size={14} weight="bold" aria-hidden="true" />
      </Link>
    </li>
  )
}

export default function PricingGrid() {
  const [billing, setBilling] = useState<Billing>('full')

  return (
    <section className="pgrid prc" aria-labelledby="pricing-title">
      <header className="pgrid__head prc__head">
        <div className="prc__head-copy">
          <span className="pgrid__eyebrow">Pricing</span>
          <h1 className="pgrid__title" id="pricing-title">
            Simple, fixed prices. Built once, yours to keep.
          </h1>
          <p className="pgrid__lede">
            Pick the package that fixes your biggest leak. Every build is tested before launch and handed over with plain-English documentation.
          </p>
        </div>

        <div className="prc__toggle" role="radiogroup" aria-label="Payment option">
          <button
            type="button"
            role="radio"
            aria-checked={billing === 'full'}
            className="prc__toggle-btn"
            onClick={() => setBilling('full')}
          >
            Pay in full
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={billing === 'split'}
            className="prc__toggle-btn"
            onClick={() => setBilling('split')}
          >
            Split payments
          </button>
        </div>
      </header>

      <div className="home__glass prc__glass">
        {/* 1. The packages */}
        <ul className="prc__tiers" role="list">
          {TIERS.map((t) => (
            <TierCard key={t.id} tier={t} billing={billing} />
          ))}
        </ul>

        {/* 2. Risk reversal */}
        <ul className="prc__promises" role="list" aria-label="What every package includes">
          {PROMISES.map((p) => (
            <li key={p.title} className="prc__promise">
              <CheckCircle size={18} weight="duotone" aria-hidden="true" />
              <span>
                <b>{p.title}.</b> {p.body}
              </span>
            </li>
          ))}
        </ul>

        {/* 3. The anchor: the same job, done another way */}
        <div className="prc__compare">
          <div className="prc__section-head">
            <span className="pgrid__eyebrow">Put it in perspective</span>
            <h2 className="prc__section-title">What the same job costs elsewhere</h2>
          </div>
          <ul className="prc__compare-list" role="list">
            {COMPARE.map((c) => (
              <li key={c.label} className={`prc__compare-row${c.highlight ? ' prc__compare-row--me' : ''}`}>
                <span className="prc__compare-label">{c.label}</span>
                <span className="prc__compare-cost">
                  <b>{c.cost}</b>
                  <span>{c.per}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* 4. Single services */}
        <div className="prc__singles">
          <div className="prc__section-head">
            <span className="pgrid__eyebrow">Need one fix?</span>
            <h2 className="prc__section-title">Single services</h2>
            <p className="prc__section-sub">Each one links to the build that proves it.</p>
          </div>
          <ul className="prc__singles-list" role="list">
            {SINGLES.map((s) => (
              <li key={s.title} className="prc__single">
                <span className="prc__single-top">
                  <span className="prc__single-index">{s.index}</span>
                  <span className="prc__single-price">
                    <small>from</small> {usd(s.price)}
                  </span>
                </span>
                <h3 className="prc__single-title">{s.title}</h3>
                <p className="prc__single-desc">{s.description}</p>
                <Link to={`/projects/${s.slug}`} className="prc__single-link">
                  See the build
                  <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 5. Monthly care */}
        <div className="prc__care">
          <div className="prc__section-head">
            <span className="pgrid__eyebrow">After launch</span>
            <h2 className="prc__section-title">Monthly care</h2>
            <p className="prc__section-sub">Optional. Cancel any month.</p>
          </div>
          <ul className="prc__care-list" role="list">
            {CARE.map((c) => (
              <li key={c.name} className={`prc__care-card${c.featured ? ' prc__care-card--featured' : ''}`}>
                <span className="prc__care-name">{c.name}</span>
                <span className="prc__care-price">
                  {usd(c.price)}
                  <small>/ month</small>
                </span>
                <p className="prc__care-desc">{c.description}</p>
                <ul className="prc__care-points" role="list">
                  {c.points.map((p) => (
                    <li key={p}>
                      <Check size={12} weight="bold" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>

        <p className="prc__note">
          <Info size={16} weight="duotone" aria-hidden="true" />
          {NOT_INCLUDED}
        </p>

        {/* 6. Questions, then one next step */}
        <div className="prc__faqs">
          <h2 className="prc__section-title">Pricing questions</h2>
          {PRICING_FAQS.map((f) => (
            <details key={f.q} className="prc__faq">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>

        <aside className="sgrid__cta">
          <div className="sgrid__cta-copy">
            <h2 className="sgrid__cta-title">Not sure which one fits?</h2>
            <p>Book a free call. I will look at how your leads come in and tell you which package pays for itself first, even if it is the smallest one.</p>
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
