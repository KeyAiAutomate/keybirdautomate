import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PaperPlaneTilt, CheckCircle, WarningCircle, EnvelopeSimple, ArrowUpRight, CaretDown } from '@/components/slab'
import { FAQS } from '@/data/faqs'
import { profile } from '@/data/profile'
import { readLead, submitLead, SubmitError, MAX_NAME, MAX_EMAIL, MAX_MESSAGE, type SubmitResult } from '@/lib/contact'

/**
 * ContactGrid - the Contact view as a fixed viewport.
 *
 * One glass sheet, two columns: the questions people ask before they write
 * on the left, on a dark plate (one open at a time, the list scrolls), and
 * the form itself on the right. Sized to the panel, so
 * nothing here scrolls; the message box takes whatever height is left.
 *
 * Submission goes through lib/contact.ts, which is the one place a form
 * backend gets wired. Until it is, the same call opens the visitor's mail
 * client with the message laid out, and the success copy says so.
 */

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'error'; note: string } | { kind: 'sent'; result: SubmitResult }

/* The plane takes this long to leave the button. The sent state waits for it
   even when the submit itself is instant, so the send is something you see
   happen rather than a panel that blinks. */
const FLIGHT_MS = 650

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** What the contact form invites people to share; shown as the message box's placeholder. */
const PROMPTS = [
  "What you're currently doing",
  "What tools you're using",
  'What takes up most of your time',
  "What problems you're experiencing",
  'What you want your business to improve',
]

/** The four roles from the About page, listed as what you can be hired for. */
const AVAILABLE_FOR = ['GHL Implementation', 'CRM & Automation', 'Technical Support', 'Marketing Automation']

/** **bold** spans inside one line of FAQ text. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  )
}

/** An FAQ answer: paragraphs split on blank lines, "- " lines as a bullet list (see data/faqs.ts). */
function FaqAnswer({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n\s*\n/).map((block, i) => {
        const lines = block.split('\n')
        return lines.every((l) => l.startsWith('- ')) ? (
          <ul key={i} className="cgrid__faq-list">
            {lines.map((l) => (
              <li key={l}>{inline(l.slice(2))}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{inline(block)}</p>
        )
      })}
    </>
  )
}

export default function ContactGrid() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  // Bumped on every failed submit so the shake replays even if the same
  // error is already showing.
  const [shake, setShake] = useState(0)
  // One question open at a time so the plate never grows past the form.
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const lead = readLead(new FormData(e.currentTarget))
    if (!lead) {
      setStatus({ kind: 'error', note: 'Add your name, a real email, and a short note.' })
      setShake((n) => n + 1)
      return
    }
    setStatus({ kind: 'sending' })
    try {
      const [result] = await Promise.all([submitLead(lead), wait(FLIGHT_MS)])
      setStatus({ kind: 'sent', result })
    } catch (err) {
      const note = err instanceof SubmitError ? err.message : 'That did not go through. Email me directly instead.'
      setStatus({ kind: 'error', note })
      setShake((n) => n + 1)
    }
  }

  const busy = status.kind === 'sending'

  return (
    <section className="pgrid cgrid" aria-labelledby="contact-title">
      <header className="pgrid__head">
        <span className="pgrid__eyebrow">FAQs / Contact</span>
        <h1 className="pgrid__title" id="contact-title">
          Tell me where your leads slip through.
        </h1>
        <p className="pgrid__lede">
          Slow replies, missed follow-ups, a messy CRM, or onboarding done by hand. You don’t need a
          perfect system before reaching out. Describe how it works today, and I’ll tell you what I’d fix first.
        </p>
      </header>

      <div className="home__glass cgrid__glass">
        {/* Left: the dark plate. What happens after you press send. */}
        <aside className="cgrid__aside" aria-labelledby="contact-faq">
          <div className="cgrid__aside-head">
            <span className="cgrid__eyebrow">FAQs</span>
            <h2 className="cgrid__aside-title" id="contact-faq">
              Quick answers.
              <br />
              <span>Still have one? Write below.</span>
            </h2>
          </div>

          <ul className="cgrid__faqs" role="list">
            {FAQS.map((f, i) => {
              const isOpen = openFaq === i
              return (
                <li key={f.q} className={`cgrid__faq${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="cgrid__faq-q"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={`cfaq-${i}`}
                  >
                    <span className="cgrid__step-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <span className="cgrid__faq-text">{f.q}</span>
                    <CaretDown size={14} weight="bold" className="cgrid__faq-caret" aria-hidden="true" />
                  </button>
                  <div className="cgrid__faq-a" id={`cfaq-${i}`} hidden={!isOpen}>
                    <FaqAnswer text={f.a} />
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="cgrid__direct">
            <a className="cgrid__mail" href={`mailto:${profile.email}`}>
              <EnvelopeSimple size={16} weight="fill" aria-hidden="true" />
              <span>{profile.email}</span>
            </a>
            <ul className="cgrid__socials" role="list">
              {profile.socials.map((s) => (
                <li key={s.label}>
                  <a className="cgrid__social" href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                    <img src={s.iconPath} alt="" loading="lazy" decoding="async" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Right: the form. */}
        <div className="cgrid__panel">
          {status.kind === 'sent' ? (
            <div className="cgrid__done" role="status">
              <span className="cgrid__done-mark" aria-hidden="true">
                <CheckCircle size={30} weight="fill" />
              </span>
              <h2 className="cgrid__done-title">
                {status.result.via === 'webhook' ? 'Message received. Let’s get you more time back.' : 'One last step: hit send.'}
              </h2>
              <p className="cgrid__done-body">
                {status.result.via === 'webhook'
                  ? 'Thanks for reaching out. I’ll look over what you shared and come back with ideas on where automation can take work off your plate, within one business day.'
                  : status.result.fallback
                    ? 'My form couldn’t send your message just now, so it’s ready to send by email instead. Open it below, press send, and I’ll come back with ideas on where automation can take work off your plate, within one business day.'
                    : `Your message is ready in Gmail${status.result.opened ? ', in the new tab' : ''}. Press send there, and I’ll come back with ideas on where automation can take work off your plate, within one business day.`}
              </p>
              {status.result.via === 'gmail' && status.result.fallback && (
                <p className="cgrid__done-alt">
                  <a href={status.result.gmailHref} target="_blank" rel="noopener noreferrer">
                    Send it with Gmail
                  </a>
                  {' or '}
                  <a href={status.result.mailtoHref}>use another email app</a>.
                </p>
              )}
              {status.result.via === 'gmail' && !status.result.fallback && (
                <p className="cgrid__done-alt">
                  {status.result.opened ? 'Gmail didn’t open? ' : 'Your browser blocked the new tab. '}
                  <a href={status.result.gmailHref} target="_blank" rel="noopener noreferrer">
                    Open it in Gmail
                  </a>
                  {' or '}
                  <a href={status.result.mailtoHref}>use another email app</a>.
                </p>
              )}
              <button type="button" className="cgrid__again" onClick={() => setStatus({ kind: 'idle' })}>
                Send another message
              </button>
            </div>
          ) : (
            <form className={`cgrid__form${busy ? ' is-sending' : ''}`} onSubmit={onSubmit} noValidate>
              <div className="cgrid__intro">
                <p className="cgrid__goal">
                  My goal is not just to automate a task.
                  <strong> It’s to help you build a system that supports your business as it grows.</strong>
                </p>
                <div className="cgrid__avail">
                  <span className="cgrid__avail-label">Available for</span>
                  <ul className="cgrid__avail-list" role="list">
                    {AVAILABLE_FOR.map((r) => (
                      <li key={r} className="cgrid__avail-chip">{r}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Honeypot. Hidden from people and assistive tech; a script that
                  fills every field trips it and the backend can drop the
                  post. autoComplete off so a browser never fills it either. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="cgrid__trap"
              />
              <div className="cgrid__row">
                <label className="cgrid__field">
                  <span className="cgrid__label">First name</span>
                  <input type="text" name="firstName" autoComplete="given-name" required maxLength={MAX_NAME} placeholder="First name" />
                </label>
                <label className="cgrid__field">
                  <span className="cgrid__label">Last name</span>
                  <input type="text" name="lastName" autoComplete="family-name" required maxLength={MAX_NAME} placeholder="Last name" />
                </label>
              </div>

              <label className="cgrid__field">
                <span className="cgrid__label">Email</span>
                <input type="email" name="email" autoComplete="email" required maxLength={MAX_EMAIL} placeholder="you@yourbusiness.com" />
              </label>

              <label className="cgrid__field cgrid__field--grow">
                <span className="cgrid__label">Tell me more about your business</span>
                <textarea
                  name="message"
                  required
                  maxLength={MAX_MESSAGE}
                  placeholder={['You can tell me:', ...PROMPTS.map((p) => `• ${p}`)].join('\n')}
                />
              </label>

              <div className="cgrid__actions">
                <button
                  key={shake}
                  type="submit"
                  className={`cgrid__submit${busy ? ' is-sending' : ''}${status.kind === 'error' ? ' is-shaking' : ''}`}
                  disabled={busy}
                >
                  <span className="cgrid__submit-plane" aria-hidden="true">
                    <PaperPlaneTilt size={17} weight="fill" />
                  </span>
                  <span className="cgrid__submit-label">{busy ? 'Sending' : 'Send message'}</span>
                  <ArrowUpRight className="cgrid__submit-arrow" size={15} weight="bold" aria-hidden="true" />
                </button>
                {status.kind === 'error' ? (
                  <span className="cgrid__status" role="alert">
                    <WarningCircle size={16} weight="fill" aria-hidden="true" />
                    {status.note}
                  </span>
                ) : (
                  <span className="cgrid__hint">
                    I’ll help you look at the process and find where CRM, automation, or better systems can make a difference.{' '}
                    <Link to="/privacy" className="cgrid__privacy">How I handle your details</Link>
                  </span>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
