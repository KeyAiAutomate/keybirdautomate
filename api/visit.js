// @ts-check
import { createHash } from 'node:crypto'

/**
 * /api/visit - the visit counter and the "someone visited" email.
 *
 *   GET   { total }  reads the counter
 *   POST  { path, referrer }  counts this visit, then { total }
 *
 * The count and the emails live in the Apps Script (google-booking/Code.gs),
 * reached through the same BOOKING_SCRIPT_URL as api/booking.js. The script
 * counts one person once every 6 hours and caps the emails per day.
 *
 * The visitor's IP address never leaves this function: only a one-way code made
 * from it is passed on, so the script can tell a repeat from a new visitor.
 */

const TIMEOUT_MS = 15_000
const BOT_RE = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios|facebookexternalhit|whatsapp|vercel/i

/** @param {number} status @param {Record<string, unknown>} body */
const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

/** @param {unknown} v @param {number} max */
const clean = (v, max) => String(v ?? '').replace(/[^\p{L}\p{N} ./_,'()-]/gu, '').trim().slice(0, max)

/** @param {string} ua */
function device(ua) {
  const os = /iphone/i.test(ua) ? 'iPhone' : /ipad/i.test(ua) ? 'iPad' : /android/i.test(ua) ? 'Android' : /windows/i.test(ua) ? 'Windows' : /mac os/i.test(ua) ? 'Mac' : /linux/i.test(ua) ? 'Linux' : 'Unknown device'
  const browser = /edg/i.test(ua) ? 'Edge' : /opr\//i.test(ua) ? 'Opera' : /samsungbrowser/i.test(ua) ? 'Samsung Internet' : /firefox|fxios/i.test(ua) ? 'Firefox' : /chrome|crios/i.test(ua) ? 'Chrome' : /safari/i.test(ua) ? 'Safari' : 'another browser'
  return `${os}, ${browser}`
}

/** City and country, from the headers Vercel adds. @param {Headers} h */
function place(h) {
  let city = h.get('x-vercel-ip-city') ?? ''
  try {
    city = decodeURIComponent(city)
  } catch {
    // Keep it as it came.
  }
  const code = h.get('x-vercel-ip-country') ?? ''
  const country = /^[A-Z]{2}$/.test(code) ? new Intl.DisplayNames(['en'], { type: 'region' }).of(code) : ''
  return [clean(city, 60), country].filter(Boolean).join(', ') || 'Unknown'
}

/** @param {string} query @param {RequestInit} [init] */
async function script(query, init) {
  const url = process.env.BOOKING_SCRIPT_URL
  if (!url) throw new Error('BOOKING_SCRIPT_URL is not set')
  const res = await fetch(url + query, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) })
  const { total } = await res.json()
  if (!Number.isInteger(total)) throw new Error('the script sent no total')
  return json(200, { total })
}

/** @param {unknown} err */
const failed = (err) => {
  console.error('visit:', err)
  return json(502, { error: 'The counter is not available.' })
}

export async function GET() {
  return script('?total=1').catch(failed)
}

/** @param {Request} request */
export async function POST(request) {
  const h = request.headers
  let originHost = ''
  try {
    originHost = new URL(h.get('origin') ?? '').host
  } catch {
    // Missing or malformed: refused below. Browsers always send it on a POST.
  }
  if (originHost !== new URL(request.url).host) return json(403, { error: 'Not allowed.' })

  const ua = h.get('user-agent') ?? ''
  if (!ua || BOT_RE.test(ua)) return GET()

  const raw = await request.text()
  /** @type {Record<string, unknown>} */
  let input = {}
  try {
    if (raw.length < 2000) input = JSON.parse(raw) ?? {}
  } catch {
    // Still a visit; it just has no page or referrer.
  }
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim()
  return script('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'visit',
      visitor: createHash('sha256').update(`${process.env.BOOKING_SCRIPT_URL}|${ip}|${ua}`).digest('hex').slice(0, 32),
      place: place(h),
      device: device(ua),
      page: clean(input.path, 100) || '/',
      from: clean(input.referrer, 100) || 'Direct (typed the address or opened a link in an app)',
    }),
  }).catch(failed)
}
