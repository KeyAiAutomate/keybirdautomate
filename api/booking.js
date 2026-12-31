// @ts-check
/**
 * /api/booking - the Book a Call page's backend (Vercel Function).
 *
 *   GET   the open slots: { slots: [ISO start, ...], durationMin, calendarChecked }.
 *         calendarChecked is false when busy times could not be read.
 *   POST  books one: { start, name, email, phone?, note?, timeZone, website }
 *
 * Bookings go to Google Calendar through a small Apps Script that runs inside
 * the owner's Google account (google-booking/). It hides busy times, creates
 * the event with a Google Meet link and invites the guest.
 *
 * If that script is not connected or does not answer, the booking is emailed to
 * the owner as a calendar invitation instead, and the visitor is told it still
 * needs confirming. A lead is never dropped.
 *
 * Vercel environment variables:
 *   BOOKING_SCRIPT_URL  The Apps Script web app URL (ends in /exec). Treat it
 *                       as a secret: anyone holding it can create bookings.
 *   RESEND_API_KEY, CONTACT_TO, CONTACT_FROM  Shared with api/contact.js.
 */

/* ---------- Your availability: change it here ---------- */
const OPEN_HOUR = 9 // First call starts 9:00 AM, Philippine time.
const CLOSE_HOUR = 22 // Last call ends by 10:00 PM.
const CLOSED_DAYS = [0] // 0 = Sunday, 1 = Monday ... 6 = Saturday.
const DURATION_MIN = 30
const NOTICE_HOURS = 4 // Nobody can book a call starting sooner than this.
const DAYS_AHEAD = 45

const TO = 'keformywork@gmail.com'
const FROM = 'Keybird Website <onboarding@resend.dev>'

const MIN = 60_000
const DAY = 24 * 60 * MIN
const MANILA = 8 * 60 * MIN // The Philippines is UTC+8 all year, no daylight saving.
const MAX_BODY = 10_000
const EMAIL_RE = /^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:]+$/
const CTRL_NO_NL = new RegExp('[\\u0000-\\u001F\\u007F]', 'g')
const CTRL_KEEP_NL = new RegExp('[\\u0000-\\u0009\\u000B-\\u001F\\u007F]', 'g')
const ZERO_WIDTH = new RegExp('[\\u200B-\\u200F\\u202A-\\u202E\\u2060\\uFEFF]', 'g')

/** @param {number} status @param {Record<string, unknown>} body */
const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

/** @param {unknown} v @param {number} max @param {boolean} [keepNewlines] */
const clean = (v, max, keepNewlines = false) =>
  String(v ?? '')
    .replace(keepNewlines ? CTRL_KEEP_NL : CTRL_NO_NL, '')
    .replace(ZERO_WIDTH, '')
    .trim()
    .slice(0, max)

/** @param {string} s */
const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/** Every slot the schedule allows, before the calendar is checked. */
function scheduleSlots(now = Date.now()) {
  const earliest = now + NOTICE_HOURS * 60 * MIN
  const today = Math.floor((now + MANILA) / DAY) * DAY // Manila midnight, as if it were UTC.
  /** @type {number[]} */
  const slots = []
  for (let d = 0; d <= DAYS_AHEAD; d++) {
    const day = today + d * DAY
    if (CLOSED_DAYS.includes(new Date(day).getUTCDay())) continue
    for (let m = OPEN_HOUR * 60; m + DURATION_MIN <= CLOSE_HOUR * 60; m += DURATION_MIN) {
      const start = day + m * MIN - MANILA
      if (start >= earliest) slots.push(start)
    }
  }
  return slots
}

/** @param {string | URL} url @param {RequestInit} [init] @param {number} [timeout] */
async function callScript(url, init, timeout = 15_000) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeout) })
  if (!res.ok) throw new Error(`Apps Script answered ${res.status}`)
  // Apps Script answers 200 with an HTML page when it fails; json() throws then.
  return res.json()
}

export async function GET() {
  let slots = scheduleSlots()
  let calendarChecked = false
  const scriptUrl = process.env.BOOKING_SCRIPT_URL
  if (scriptUrl && slots.length) {
    try {
      const url = new URL(scriptUrl)
      url.searchParams.set('from', new Date(slots[0]).toISOString())
      url.searchParams.set('to', new Date(slots[slots.length - 1] + DURATION_MIN * MIN).toISOString())
      const { busy } = await callScript(url)
      if (!Array.isArray(busy)) throw new Error('Apps Script sent no busy list')
      slots = slots.filter((s) => !busy.some(([from, to]) => s < to && s + DURATION_MIN * MIN > from))
      calendarChecked = true
    } catch (err) {
      // Show the schedule anyway: the script checks again when a slot is booked.
      console.error('booking: could not read the calendar:', err)
    }
  }
  return json(200, { slots: slots.map((s) => new Date(s).toISOString()), durationMin: DURATION_MIN, calendarChecked })
}

/** @typedef {{ start: number, end: number, name: string, email: string, phone: string, note: string, timeZone: string }} Booking */

/** @param {number} t */
const icsTime = (t) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '')
/** @param {string} s */
const icsText = (s) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1')
/** iCalendar lines are at most 75 bytes; longer ones continue after a space. @param {string} line */
function fold(line) {
  let out = ''
  let bytes = 0
  for (const ch of line) {
    const n = Buffer.byteLength(ch)
    if (bytes + n > 73) {
      out += '\r\n '
      bytes = 1
    }
    out += ch
    bytes += n
  }
  return out
}

/** @param {Booking} b @param {string} to @param {string} from */
function invite(b, to, from) {
  const organizer = from.match(/<([^>]+)>/)?.[1] ?? from
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Keybird//Website booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:booking-${b.start}@keybirdautomates.com`,
    // Fixed, not "now": the same booking must give the same email (see sendEmail).
    `DTSTAMP:${icsTime(b.start - DAYS_AHEAD * 2 * DAY)}`,
    `DTSTART:${icsTime(b.start)}`,
    `DTEND:${icsTime(b.end)}`,
    `SUMMARY:${icsText(`Call with ${b.name}`)}`,
    `DESCRIPTION:${icsText(details(b).join('\n'))}`,
    `ORGANIZER;CN=Keybird Website:mailto:${organizer}`,
    `ATTENDEE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${to}`,
    'STATUS:CONFIRMED',
    'SEQUENCE:0',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n')
}

/** @param {Booking} b */
const details = (b) => [
  `Name: ${b.name}`,
  `Email: ${b.email}`,
  ...(b.phone ? [`Phone / WhatsApp: ${b.phone}`] : []),
  `Their time zone: ${b.timeZone}`,
  ...(b.note ? ['', b.note] : []),
]

/**
 * Tell the owner. With `asInvite` the email IS the booking: it carries the
 * calendar invitation, and the idempotency key makes Resend refuse a second
 * person on the same slot (it remembers keys for 24 hours).
 * @param {Booking} b @param {boolean} asInvite @returns {Promise<'sent' | 'taken'>}
 */
async function sendEmail(b, asInvite) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) throw new Error('RESEND_API_KEY is not set')
  const to = process.env.CONTACT_TO || TO
  const from = process.env.CONTACT_FROM || FROM
  const when = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(b.start)
  const next = asInvite
    ? `This one still needs you: accept the attached invitation, then press Reply to send ${b.name} the meeting link.`
    : `It is on your Google Calendar with a Meet link, and ${b.name} has been invited.`
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(asInvite ? { 'Idempotency-Key': `booking-${b.start}` } : {}),
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: b.email,
      subject: `${asInvite ? 'Confirm booking' : 'New booking'}: ${b.name}, ${when}`,
      text: [`${when} (Philippine time)`, '', ...details(b), '', next].join('\n'),
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#0b1e3f">
<p style="margin:0 0 4px;color:#c2570c;font-size:12px;font-weight:bold;letter-spacing:.05em">NEW BOOKING FROM KEYBIRDAUTOMATES.COM</p>
<p style="margin:0 0 16px;font-size:18px"><strong>${escapeHtml(when)}</strong> (Philippine time)</p>
<div style="white-space:pre-wrap;padding:14px 16px;background:#f4f4ed;border-radius:10px">${escapeHtml(details(b).join('\n'))}</div>
<p style="margin:16px 0 0;color:#5b6475;font-size:13px">${escapeHtml(next)}</p>
</div>`,
      ...(asInvite
        ? {
            attachments: [
              {
                filename: 'invite.ics',
                content: Buffer.from(invite(b, to, from)).toString('base64'),
                content_type: 'text/calendar; charset=utf-8; method=REQUEST',
              },
            ],
          }
        : {}),
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (asInvite && res.status === 409) return 'taken'
  if (!res.ok) throw new Error(`Resend answered ${res.status}: ${await res.text().catch(() => '')}`)
  return 'sent'
}

const taken = () => json(409, { error: 'Someone just took that time. Please pick another one.' })

/** @param {Request} request */
export async function POST(request) {
  // Only this site's own pages may post here.
  const origin = request.headers.get('origin')
  if (origin) {
    let originHost = ''
    try {
      originHost = new URL(origin).host
    } catch {
      // A malformed Origin header is treated as foreign.
    }
    if (originHost !== new URL(request.url).host) return json(403, { error: 'Not allowed.' })
  }

  const raw = await request.text()
  if (raw.length > MAX_BODY) return json(413, { error: 'That note is too long.' })
  /** @type {Record<string, unknown> | null} */
  let input = null
  try {
    input = JSON.parse(raw)
  } catch {
    // Handled below with every other non-object body.
  }
  if (!input || typeof input !== 'object') return json(400, { error: 'Something went wrong. Please try again.' })

  // Honeypot filled: a bot. Answer as if it worked so it learns nothing.
  if (String(input.website ?? '') !== '') return json(200, { ok: true, confirmed: true })

  const start = Date.parse(String(input.start ?? ''))
  let timeZone = clean(input.timeZone, 64)
  try {
    new Intl.DateTimeFormat('en-US', { timeZone })
  } catch {
    timeZone = 'Asia/Manila'
  }
  /** @type {Booking} */
  const b = {
    start,
    end: start + DURATION_MIN * MIN,
    name: clean(input.name, 80),
    email: clean(input.email, 254),
    phone: clean(input.phone, 40),
    note: clean(input.note, 1500, true),
    timeZone: timeZone || 'Asia/Manila',
  }
  if (!b.name || !EMAIL_RE.test(b.email)) return json(400, { error: 'Add your name and a real email address.' })
  // Rejects Sundays, off hours, the past and anything not on the slot grid.
  if (!scheduleSlots().includes(start)) {
    return json(409, { error: 'That time is no longer open. Please pick another one.' })
  }

  const scriptUrl = process.env.BOOKING_SCRIPT_URL
  if (scriptUrl) {
    try {
      const out = await callScript(
        scriptUrl,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) },
        25_000,
      )
      if (out.error === 'taken') return taken()
      if (out.error === 'limit') {
        return json(429, { error: 'You already have a call booked with this email. Check your inbox for the invitation.' })
      }
      if (!out.ok) throw new Error(`Apps Script: ${out.error}`)
      await sendEmail(b, false).catch((err) => console.error('booking: booked, but the notice email failed:', err))
      return json(200, { ok: true, confirmed: true, meetUrl: out.meetUrl || null })
    } catch (err) {
      console.error('booking: could not write to the calendar, emailing it instead:', err)
    }
  }

  try {
    if ((await sendEmail(b, true)) === 'taken') return taken()
    return json(200, { ok: true, confirmed: false })
  } catch (err) {
    console.error('booking: could not send the booking:', err)
    return json(502, { error: 'The booking did not go through. Please email me instead.' })
  }
}
