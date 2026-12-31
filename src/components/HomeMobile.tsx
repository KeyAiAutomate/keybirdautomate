import { Link } from 'react-router-dom'
import { SealCheck, CaretRight, Play, Stack, Briefcase, ChartLineUp, VideoCamera } from '@/components/slab'
import { profile } from '@/data/profile'
import { FEATURES } from '@/data/features'
import { HEADLINE_RESULTS } from '@/data/results'
import ProfileName from './ProfileName'
import VisitCount from './VisitCount'
import QuickMenu from './QuickMenu'

/**
 * Home on a phone, the parts the rail and the bento used to carry:
 *
 *   HomeProfile  avatar, name, verified mark, handle and the QuickMenu
 *                (theme + accessibility) - the rail's identity block, laid flat
 *   HomeStats    three proof facts (profile.stats), each named by a glyph so
 *                it reads at a glance
 *   HomeExplore  one shelf card per rail view in a snap row, then the first
 *                testimonial as a video stage
 */

export function HomeProfile() {
  return (
    <header className="hprofile">
      <img className="hprofile__avatar" src={profile.avatarSrc} alt="" width={56} height={56} />
      <div className="hprofile__who">
        <span className="hprofile__name">
          <ProfileName />
          <SealCheck size={16} weight="fill" className="hprofile__verified" aria-label={profile.verifiedLabel} />
        </span>
        <span className="hprofile__handle">
          <span>{profile.handle}</span>
          <span>{profile.role}</span>
        </span>
        <VisitCount />
      </div>
      <QuickMenu className="hprofile__menu" />
    </header>
  )
}

/** The rail's social row: the rail is hidden on phones and tablets. */
export function HomeSocials() {
  return (
    <ul className="hsocials" role="list" aria-label="Social profiles">
      {profile.socials.map(({ label, href, iconPath }) => (
        <li key={label}>
          <a className="hsocials__link" href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
            <span
              className="hsocials__icon"
              style={{ ['--icon-url' as string]: `url('${iconPath}')` }}
              aria-hidden="true"
            />
          </a>
        </li>
      ))}
    </ul>
  )
}

export function HomeStats() {
  return (
    <ul className="hstats" role="list">
      {profile.stats.map(({ value, label, Icon }, i) => (
        <li key={i}>
          <Icon className="hstats__icon" size={18} weight="duotone" aria-hidden="true" />
          <b className="hstats__value">{value}</b>
          <span className="hstats__label">{label}</span>
        </li>
      ))}
    </ul>
  )
}

const TILE_LIST = [
  { label: 'Projects', to: '/projects', title: 'Real builds you can open', desc: 'AI lead scoring, a real estate CRM, booking, onboarding and a live client ticketing system.', img: '/images/projects/rock-rakan/landing-card.webp' },
  { label: 'Services', to: '/services', title: 'Automations that reply, qualify and book', desc: 'Five services, each backed by a build you can open.', Icon: Stack },
  { label: 'Videos', to: '/videos', title: 'Watch me build and fix a system', desc: 'A full lead follow-up walkthrough and a real troubleshooting session.', Icon: VideoCamera },
  // Showcase can be switched off in data/features.ts.
  ...(FEATURES.showcase
    ? [{ label: 'Showcase', to: '/showcase', title: 'GHL build log', desc: '16 workflows, 37 tests passed', Icon: Briefcase, accent: true }]
    : []),
  // Testimonials is on standby (data/features.ts); Results takes its tile.
  FEATURES.testimonials
    ? { label: 'Testimonials', to: '/testimonials', title: 'PLACEHOLDER - testimonials headline', desc: 'Tell me what to put here.', img: '/placeholders/testimonial-1.jpg' }
    : { label: 'Results', to: '/results', title: 'Proof you can check', desc: '18/18 AI tests, 15/15 CRM tests, replies in seconds.', Icon: ChartLineUp },
  { label: 'About', to: '/about', title: `Hi, I'm ${profile.firstName}.`, desc: '2 years inside day-to-day operations. Now I automate them.', img: profile.about.fanSrcs[0] },
]

const TILES = TILE_LIST.map((t, i) => ({ ...t, n: String(i + 1).padStart(2, '0') }))

export function HomeExplore() {
  return (
    <>
      <div className="hsec">
        <h2 className="hsec__title">Explore</h2>
      </div>
      <ul className="htiles" role="list">
        {TILES.map((t) => (
          <li key={t.to}>
            <Link to={t.to} className={`htile${'accent' in t && t.accent ? ' htile--accent' : ''}`}>
              {'img' in t ? (
                <span className="htile__media"><img className="htile__img" src={t.img} alt="" loading="lazy" /></span>
              ) : (
                <span className="htile__media htile__glyph"><t.Icon size={52} weight="duotone" aria-hidden="true" /></span>
              )}
              <span className="htile__body">
                <span className="htile__n">{t.n} {t.label}</span>
                <span className="htile__title">{t.title}</span>
                <span className="htile__desc">{t.desc}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Testimonials is on standby (data/features.ts): until it is switched
          back on, verified results stand in for the client video. */}
      {FEATURES.testimonials ? (
        <>
          {/* A header that links carries its chevron on the title itself. */}
          <div className="hsec">
            <h2 className="hsec__title">
              <Link to="/testimonials" className="hsec__link">
                What clients say
                <CaretRight size={16} weight="bold" aria-hidden="true" />
              </Link>
            </h2>
          </div>
          <Link to="/testimonials" className="hproof" aria-label="Client testimonial. PLACEHOLDER - a one-line teaser for your best testimonial.">
            <span className="hproof__stage">
              <img src="/placeholders/testimonial-1.jpg" alt="" loading="lazy" />
              <span className="hproof__play" aria-hidden="true"><Play size={20} weight="fill" /></span>
              <span className="hproof__dur" aria-hidden="true">0:00</span>
            </span>
            <span className="hproof__copy">
              <span className="hproof__title">PLACEHOLDER - tell me what to put here: a one-line teaser for your best testimonial.</span>
              <span className="hproof__meta">PLACEHOLDER - client role</span>
            </span>
          </Link>
        </>
      ) : (
        <>
          <div className="hsec">
            <h2 className="hsec__title">
              <Link to="/results" className="hsec__link">
                Verified results
                <CaretRight size={16} weight="bold" aria-hidden="true" />
              </Link>
            </h2>
          </div>
          <ul className="hresults" role="list">
            {HEADLINE_RESULTS.map((r) => (
              <li key={r.label} className="hresults__item">
                <span className="hresults__value">{r.value}</span>
                <span className="hresults__label">{r.label}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
