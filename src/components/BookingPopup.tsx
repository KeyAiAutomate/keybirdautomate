import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, X } from '@/components/slab'
import { dayKey, hasBooked, loadSlots } from '@/lib/booking'

/**
 * BookingPopup - invites a visitor to book a call, once per visit.
 *
 * It waits for the intro to hand the page over, then offers the next real open
 * times. Picking one opens /book with that time already chosen. It stays away
 * from /book and /contact, and from anyone who has booked before.
 */

const SEEN_KEY = 'kv-book-popup'
const DELAY_MS = 1800
const QUIET_ROUTES = ['/book', '/contact']

function wasSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) !== null
  } catch {
    return false
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* private mode: it may show again on reload */
  }
}

/** 8 AM to 10 PM where the visitor is: a time people would really take a call. */
const isWakingHour = (iso: string) => {
  const hour = new Date(iso).getHours()
  return hour >= 8 && hour < 22
}

/** One time on each of the next three open days, at a waking hour when there is one. */
function pickThree(slots: string[]): string[] {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const days = new Map<string, string>()
  for (const slot of slots) {
    const key = dayKey(slot, zone)
    const kept = days.get(key)
    if (!kept) {
      if (days.size === 3) break
      days.set(key, slot)
    } else if (isWakingHour(slot) && !isWakingHour(kept)) {
      days.set(key, slot)
    }
  }
  return [...days.values()]
}

const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', options).format(new Date(iso))

export default function BookingPopup() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [times, setTimes] = useState<string[]>([])
  const quiet = QUIET_ROUTES.includes(pathname)

  useEffect(() => {
    if (quiet || wasSeen() || hasBooked()) return
    const ctl = new AbortController()
    loadSlots(ctl.signal)
      .then((d) => setTimes(pickThree(d.slots)))
      .catch(() => {
        // No times to offer: the popup still links to the calendar.
      })

    let readySince = 0
    const timer = window.setInterval(() => {
      const root = document.documentElement.classList
      // Not over the intro, and not over a preview the visitor has opened.
      const blocked =
        root.contains('is-intro') || root.contains('is-intro-head') || document.querySelector('[aria-modal="true"]') !== null
      if (blocked) {
        readySince = 0
        return
      }
      readySince ||= Date.now()
      if (Date.now() - readySince < DELAY_MS) return
      window.clearInterval(timer)
      markSeen()
      dialogRef.current?.showModal()
      // Focus the dialog itself, so no button looks pre-selected.
      dialogRef.current?.focus()
    }, 200)

    return () => {
      window.clearInterval(timer)
      ctl.abort()
    }
  }, [quiet])

  const close = () => dialogRef.current?.close()
  const goBook = (slot?: string) => {
    close()
    navigate('/book', { state: slot ? { slot } : null })
  }
  // The card fills the dialog, so a click on the dialog itself is the backdrop.
  const onBackdrop = (e: MouseEvent) => {
    if (e.target === e.currentTarget) close()
  }

  return (
    <dialog ref={dialogRef} className="bpop" tabIndex={-1} aria-labelledby="bpop-title" onClick={onBackdrop}>
      <div className="bpop__card">
        <button type="button" className="bpop__close" onClick={close} aria-label="Close">
          <X size={18} weight="bold" aria-hidden="true" />
        </button>
        <div className="bpop__photo">
          <img src="/images/profile/booking-half.webp" alt="" width={430} height={640} />
        </div>
        <div className="bpop__body">
          <h2 id="bpop-title">Losing leads to slow replies?</h2>
          <p>Book a free 30-minute call with me. I’ll look at how your leads come in and tell you what I’d fix first.</p>
          {times.length > 0 && (
            <>
              <p className="bpop__label">Next open times</p>
              <div className="bpop__times">
                {times.map((t) => (
                  <button key={t} type="button" className="bkg__key bpop__time" onClick={() => goBook(t)}>
                    <span>{format(t, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                    {format(t, { hour: 'numeric', minute: '2-digit' })}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="bpop__actions">
            <button type="button" className="cgrid__submit" onClick={() => goBook()}>
              See all open times
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>
            <button type="button" className="bpop__later" onClick={close}>Not now</button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
