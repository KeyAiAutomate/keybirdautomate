/**
 * Booking: talks to /api/booking (api/booking.js), which owns the schedule.
 * This side only groups the open slots by day in the visitor's time zone.
 */
import { EMAIL_RE, sanitize } from '@/lib/contact'

const ENDPOINT = '/api/booking'

export type Slots = { slots: string[]; durationMin: number }
export type BookingResult = { confirmed: boolean; meetUrl?: string | null }
export type Guest = { name: string; email: string; phone: string; note: string; website: string }

/** `slotGone`: the time was taken meanwhile, so the visitor has to pick again. */
export class BookingError extends Error {
  constructor(message: string, readonly slotGone = false) {
    super(message)
  }
}

export async function loadSlots(signal?: AbortSignal): Promise<Slots> {
  const res = await fetch(ENDPOINT, { signal })
  if (!res.ok) throw new Error(`booking: ${res.status}`)
  return res.json()
}

/** Reads the details form; null when the name or email is missing or wrong. */
export function readGuest(data: FormData): Guest | null {
  const field = (key: string, max: number, newlines = false) =>
    sanitize(String(data.get(key) ?? ''), newlines).trim().slice(0, max)
  const guest = {
    name: field('name', 80),
    email: field('email', 254),
    phone: field('phone', 40),
    note: field('note', 1500, true),
    website: String(data.get('website') ?? ''),
  }
  return guest.name && EMAIL_RE.test(guest.email) ? guest : null
}

export async function book(start: string, timeZone: string, guest: Guest): Promise<BookingResult> {
  let res: Response
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ start, timeZone, ...guest }),
    })
  } catch {
    throw new BookingError('No connection. Check your internet and try again.')
  }
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new BookingError(body?.error || 'The booking did not go through. Please email me instead.', res.status === 409)
  return body
}

const BOOKED_KEY = 'kv-booked'

/** Remembers in this browser that a call was booked, so the popup stops asking. */
export function rememberBooked() {
  try {
    localStorage.setItem(BOOKED_KEY, '1')
  } catch {
    /* private mode: the popup may show again */
  }
}

export function hasBooked(): boolean {
  try {
    return localStorage.getItem(BOOKED_KEY) !== null
  } catch {
    return false
  }
}

/** 'YYYY-MM-DD' of an instant in a time zone. */
export function dayKey(iso: string | number | Date, timeZone: string): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso))
}

export function groupByDay(slots: string[], timeZone: string): Map<string, string[]> {
  const days = new Map<string, string[]>()
  for (const slot of slots) {
    const key = dayKey(slot, timeZone)
    const day = days.get(key)
    if (day) day.push(slot)
    else days.set(key, [slot])
  }
  return days
}

/** 8 AM to 10 PM in the visitor's zone: a time people would really take a call. */
const isWakingHour = (iso: string, timeZone: string) => {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit' }).format(new Date(iso)))
  return hour >= 8 && hour < 22
}

/** One time on each of the next three open days, at a waking hour when there is one. */
export function nextOpenTimes(slots: string[], timeZone: string): string[] {
  return [...groupByDay(slots, timeZone).values()]
    .slice(0, 3)
    .map((times) => times.find((t) => isWakingHour(t, timeZone)) ?? times[0])
}

/** The visitor's own "add to calendar" link. */
export function googleCalendarLink(start: string, durationMin: number, details: string): string {
  const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '')
  const from = Date.parse(start)
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Call with Keybird N. Evasco',
    dates: `${stamp(from)}/${stamp(from + durationMin * 60_000)}`,
    details,
  })
  return `https://calendar.google.com/calendar/render?${q}`
}
