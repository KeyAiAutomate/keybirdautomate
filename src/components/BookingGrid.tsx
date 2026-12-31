import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CalendarPlus,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Clock,
  EnvelopeSimple,
  GlobeHemisphereEast,
  VideoCamera,
  WarningCircle,
} from '@/components/slab'
import { profile } from '@/data/profile'
import {
  book,
  BookingError,
  dayKey,
  googleCalendarLink,
  groupByDay,
  loadSlots,
  readGuest,
  rememberBooked,
  type BookingResult,
  type Slots,
} from '@/lib/booking'

/**
 * BookingGrid - the Book a Call view.
 *
 * The familiar booking-widget order (who and what, a month, the times, your
 * details) built out of keycaps: open days and times are raised keys, the one
 * you pick is pressed in and lit orange, closed days are flat blanks.
 *
 * The schedule itself lives in api/booking.js.
 */

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const HOME_ZONE = 'Asia/Manila'

const AGENDA = [
  'How leads reach you today',
  'Where replies or admin slip through',
  'What I would fix first',
]

type Step = 'time' | 'details' | 'done'

/** The month and the times stack in one column (booking.css). */
const isStacked = () => window.matchMedia('(max-width: 759px)').matches

const localZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || HOME_ZONE

function zoneOptions(current: string): string[] {
  const all = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []
  return [...new Set([current, HOME_ZONE, ...all])].sort()
}

/** 'YYYY-MM' moved by n months. */
function shiftMonth(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7)
}

/** Formats a calendar day ('YYYY-MM-DD'); the day has no zone, so UTC keeps it put. */
const formatDay = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`))

const formatTime = (iso: string, timeZone: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).format(new Date(iso))

export default function BookingGrid() {
  // A time picked in the popup (BookingPopup.tsx) arrives as router state.
  const { state } = useLocation()
  const wanted = useRef<string | undefined>(state?.slot)
  const [data, setData] = useState<Slots | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [timeZone, setTimeZone] = useState(localZone)
  const [month, setMonth] = useState<string | null>(null)
  const [day, setDay] = useState<string | null>(null)
  const [slot, setSlot] = useState<string | null>(null)
  const [step, setStep] = useState<Step>('time')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<BookingResult | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const timesRef = useRef<HTMLDivElement>(null)

  const load = useCallback((signal?: AbortSignal) => {
    setLoadFailed(false)
    return loadSlots(signal)
      .then((loaded) => {
        setData(loaded)
        const slot = wanted.current
        wanted.current = undefined
        if (!slot || !loaded.slots.includes(slot)) return
        const d = dayKey(slot, localZone())
        setDay(d)
        setMonth(d.slice(0, 7))
        setSlot(slot)
        setStep('details')
      })
      .catch(() => {
        if (!signal?.aborted) setLoadFailed(true)
      })
  }, [])

  useEffect(() => {
    const ctl = new AbortController()
    void load(ctl.signal)
    return () => ctl.abort()
  }, [load])

  const days = useMemo(() => groupByDay(data?.slots ?? [], timeZone), [data, timeZone])
  const zones = useMemo(() => zoneOptions(localZone()), [])
  const dayKeys = [...days.keys()]
  const firstMonth = dayKeys[0]?.slice(0, 7) ?? dayKey(Date.now(), timeZone).slice(0, 7)
  const lastMonth = dayKeys[dayKeys.length - 1]?.slice(0, 7) ?? firstMonth
  const shownMonth = month ?? firstMonth
  const today = dayKey(Date.now(), timeZone)

  const [y, m] = shownMonth.split('-').map(Number)
  const blanks = new Date(Date.UTC(y, m - 1, 1)).getUTCDay()
  const monthLength = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const times = (day && days.get(day)) || []

  const goTo = (next: Step) => {
    setStep(next)
    setError('')
    // Move keyboard and screen-reader users with the step, and phones back to its top.
    requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true })
      panelRef.current?.scrollIntoView({ block: isStacked() ? 'start' : 'nearest' })
    })
  }

  const pickDay = (d: string) => {
    setDay(d)
    setSlot(null)
    setError('')
    // Stacked layout: the times open below the month, so bring them into view.
    if (isStacked()) {
      requestAnimationFrame(() => timesRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
    }
  }

  const pickSlot = (t: string) => {
    setSlot(t)
    // Stacked layout: Next is a long scroll away, so go straight on.
    if (isStacked()) goTo('details')
  }

  const changeZone = (zone: string) => {
    setTimeZone(zone)
    // The same instant can fall on another date in the new zone.
    const d = slot ? dayKey(slot, zone) : null
    setDay(d)
    setMonth(d ? d.slice(0, 7) : null)
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!slot || busy) return
    const guest = readGuest(new FormData(e.currentTarget))
    if (!guest) {
      setError('Add your name and a real email address.')
      return
    }
    setBusy(true)
    setError('')
    try {
      setResult(await book(slot, timeZone, guest))
      rememberBooked()
      goTo('done')
    } catch (err) {
      if (err instanceof BookingError && err.slotGone) {
        setSlot(null)
        goTo('time')
        void load()
      }
      setError(err instanceof Error ? err.message : 'The booking did not go through. Please email me instead.')
    } finally {
      setBusy(false)
    }
  }

  const reset = () => {
    setSlot(null)
    setDay(null)
    setResult(null)
    goTo('time')
    void load()
  }

  const slotDay = slot ? formatDay(dayKey(slot, timeZone), { weekday: 'long', month: 'long', day: 'numeric' }) : ''
  const duration = data?.durationMin ?? 30

  const errorNote = error && (
    <p className="bkg__error" role="alert">
      <WarningCircle size={16} weight="fill" aria-hidden="true" />
      {error}
    </p>
  )

  return (
    <section className="pgrid bkg" aria-labelledby="book-title">
      <header className="pgrid__head">
        <span className="pgrid__eyebrow">Book a call</span>
        <h1 className="pgrid__title" id="book-title">Pick a key. Get a call.</h1>
        <p className="pgrid__lede">
          A free {duration}-minute call about how your leads come in and what to automate first. Open Monday to Saturday.
        </p>
      </header>

      <div className="home__glass bkg__glass">
        <aside className="bkg__aside" aria-label="About the call">
          <div className="bkg__host">
            <img src="/images/profile/profile-avatar.png" alt="" width={60} height={60} />
            <div>
              <p className="bkg__host-name">{profile.name}</p>
              <p className="bkg__host-role">GoHighLevel Automation Specialist</p>
            </div>
          </div>
          <h2 className="bkg__aside-title">Free automation call</h2>
          <ul className="bkg__facts" role="list">
            <li><Clock size={17} weight="fill" aria-hidden="true" />{duration} minutes</li>
            <li><VideoCamera size={17} weight="fill" aria-hidden="true" />Google Meet</li>
            <li><CalendarCheck size={17} weight="fill" aria-hidden="true" />Monday to Saturday, Philippine time</li>
          </ul>
          <div className="bkg__agenda">
            <p>What we cover</p>
            <ul>{AGENDA.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
          <Link className="bkg__write" to="/contact">
            <EnvelopeSimple size={16} weight="fill" aria-hidden="true" />
            Rather write? Send a message
          </Link>
        </aside>

        <div
          className="bkg__panel"
          ref={panelRef}
          tabIndex={-1}
          role="group"
          aria-label={step === 'time' ? 'Choose a date and time' : step === 'details' ? 'Your details' : 'Booking result'}
        >
          {step === 'time' && (
            <>
              <div className="bkg__pick">
                <div className="bkg__month">
                  <div className="bkg__month-head">
                    <h2 aria-live="polite">{formatDay(`${shownMonth}-01`, { month: 'long', year: 'numeric' })}</h2>
                    <button type="button" className="bkg__nav" aria-label="Previous month" disabled={shownMonth <= firstMonth} onClick={() => setMonth(shiftMonth(shownMonth, -1))}>
                      <CaretLeft size={16} weight="bold" aria-hidden="true" />
                    </button>
                    <button type="button" className="bkg__nav" aria-label="Next month" disabled={shownMonth >= lastMonth} onClick={() => setMonth(shiftMonth(shownMonth, 1))}>
                      <CaretRight size={16} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="bkg__week" aria-hidden="true">
                    {WEEKDAYS.map((w) => <span key={w}>{w}</span>)}
                  </div>
                  <div className={`bkg__days${data ? '' : ' is-loading'}`} aria-busy={!data && !loadFailed}>
                    {Array.from({ length: monthLength }, (_, i) => {
                      const key = `${shownMonth}-${String(i + 1).padStart(2, '0')}`
                      const open = days.has(key)
                      return (
                        <button
                          key={key}
                          type="button"
                          className={`bkg__key bkg__day${key === today ? ' is-today' : ''}`}
                          style={i === 0 ? { gridColumnStart: blanks + 1 } : undefined}
                          disabled={!open}
                          aria-pressed={key === day}
                          aria-label={`${formatDay(key, { weekday: 'long', month: 'long', day: 'numeric' })}${open ? '' : ', not available'}`}
                          onClick={() => pickDay(key)}
                        >
                          {i + 1}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="bkg__times" ref={timesRef}>
                  <h2>{day ? formatDay(day, { weekday: 'short', month: 'short', day: 'numeric' }) : 'Times'}</h2>
                  {loadFailed ? (
                    <div className="bkg__empty" role="alert">
                      <p>The calendar did not load.</p>
                      <button type="button" className="bkg__text-btn" onClick={() => void load()}>Try again</button>
                    </div>
                  ) : !data ? (
                    <p className="bkg__empty" role="status">Checking open times…</p>
                  ) : times.length ? (
                    // data-lenis-prevent: the wheel scrolls this list, not the page.
                    <div className="bkg__slots" data-lenis-prevent>
                      {times.map((t) => (
                        <button key={t} type="button" className="bkg__key bkg__slot" aria-pressed={t === slot} onClick={() => pickSlot(t)}>
                          {formatTime(t, timeZone)}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="bkg__empty">Choose a day to see the open times.</p>
                  )}
                </div>
              </div>

              {errorNote}
              <div className="bkg__foot">
                <label className="bkg__zone">
                  <GlobeHemisphereEast size={17} weight="fill" aria-hidden="true" />
                  <span className="bkg__sr">Time zone</span>
                  <select value={timeZone} onChange={(e) => changeZone(e.target.value)}>
                    {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>)}
                  </select>
                </label>
                <button type="button" className="cgrid__submit bkg__next" disabled={!slot} onClick={() => goTo('details')}>
                  Next
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </>
          )}

          {step === 'details' && slot && (
            <form className="bkg__form" onSubmit={onSubmit} noValidate>
              <button type="button" className="bkg__text-btn bkg__back" onClick={() => goTo('time')}>
                <ArrowLeft size={15} weight="bold" aria-hidden="true" />
                Change time
              </button>
              <div className="bkg__chosen">
                <span className="bkg__key" aria-hidden="true">{formatTime(slot, timeZone)}</span>
                <p>
                  <strong>{slotDay}, {formatTime(slot, timeZone)}</strong>
                  <span>{timeZone.replace(/_/g, ' ')}, {duration} minutes</span>
                </p>
              </div>

              {/* Honeypot: hidden from people, filled in by bots. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="cgrid__trap" />
              <label className="cgrid__field">
                <span className="cgrid__label">Name</span>
                <input type="text" name="name" autoComplete="name" required maxLength={80} />
              </label>
              <div className="cgrid__row bkg__row">
                <label className="cgrid__field">
                  <span className="cgrid__label">Email</span>
                  <input type="email" name="email" autoComplete="email" required maxLength={254} placeholder="you@yourbusiness.com" />
                </label>
                <label className="cgrid__field">
                  <span className="cgrid__label">Phone or WhatsApp (optional)</span>
                  <input type="tel" name="phone" autoComplete="tel" maxLength={40} />
                </label>
              </div>
              <label className="cgrid__field">
                <span className="cgrid__label">What should we look at? (optional)</span>
                <textarea name="note" rows={4} maxLength={1500} placeholder="Slow replies, missed follow-ups, a messy CRM…" />
              </label>
              {errorNote}
              <div className="bkg__foot">
                <Link to="/privacy" className="cgrid__privacy bkg__privacy">How I handle your details</Link>
                <button type="submit" className="cgrid__submit bkg__next" disabled={busy}>
                  {busy ? 'Booking…' : 'Book this call'}
                  <CalendarCheck size={17} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          {step === 'done' && slot && result && (
            <div className="cgrid__done" role="status">
              <span className="cgrid__done-mark" aria-hidden="true">
                <CheckCircle size={30} weight="fill" />
              </span>
              <h2 className="cgrid__done-title">{result.confirmed ? 'You’re booked.' : 'Request received.'}</h2>
              <p className="bkg__done-when">
                {slotDay}, {formatTime(slot, timeZone)}
                <span>{timeZone.replace(/_/g, ' ')}</span>
              </p>
              <p className="cgrid__done-body">
                {result.confirmed
                  ? 'A Google Calendar invitation with the Meet link is on its way to your email. See you there.'
                  : 'I’ll confirm this time by email and send you the Google Meet link.'}
              </p>
              <div className="bkg__done-links">
                {result.meetUrl ? (
                  <a href={result.meetUrl} target="_blank" rel="noopener noreferrer">
                    <VideoCamera size={16} weight="fill" aria-hidden="true" />
                    Meeting link
                  </a>
                ) : (
                  <a href={googleCalendarLink(slot, duration, 'Booked on www.keybirdautomates.com')} target="_blank" rel="noopener noreferrer">
                    <CalendarPlus size={16} weight="fill" aria-hidden="true" />
                    Add to my calendar
                  </a>
                )}
              </div>
              <button type="button" className="cgrid__again" onClick={reset}>Back to the calendar</button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
