// @ts-check
/**
 * POST /api/contact - the contact form's backend (Vercel Function).
 *
 * Emails each inquiry to the site owner's Gmail through Resend
 * (https://resend.com). Reply-To is the visitor, so pressing Reply in Gmail
 * answers them directly.
 *
 * Vercel environment variables (Project > Settings > Environment Variables):
 *   RESEND_API_KEY  Required. A Resend API key with "Sending access". Secret:
 *                   never prefix it with VITE_.
 *   CONTACT_TO      Optional. Where inquiries go. Defaults to TO below.
 *   CONTACT_FROM    Optional. The sender. Defaults to Resend's shared test
 *                   address, which can only deliver to the email the Resend
 *                   account was opened with. To send from your own domain
 *                   (e.g. "Keybird Website <hello@keybirdautomates.com>"),
 *                   verify the domain in Resend first.
 *
 * Answers: 200 { ok: true } when the email is accepted; 400 { error } when a
 * field is wrong (the visitor can fix it); anything else means the form falls
 * back to the visitor's own email app (src/lib/contact.ts), so no lead is lost.
 *
 * Plain JavaScript on purpose: Vercel runs it as is, with no TypeScript
 * settings of its own to match.
 */

const TO = 'keformywork@gmail.com'
const FROM = 'Keybird Website <onboarding@resend.dev>'
const TIMEOUT_MS = 8000

const MAX_NAME = 80
const MAX_EMAIL = 254
const MAX_MESSAGE = 5000
const MAX_BODY = 20000
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Control characters (newlines kept in the message), zero-width and bidi marks.
const CTRL_NO_NL = new RegExp('[\\u0000-\\u001F\\u007F]', 'g')
const CTRL_KEEP_NL = new RegExp('[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F]', 'g')
const ZERO_WIDTH = new RegExp('[\\u200B-\\u200F\\u202A-\\u202E\\u2060\\uFEFF]', 'g')

/** @param {number} status @param {Record<string, unknown>} body */
const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

/** @param {unknown} v @param {number} max @param {boolean} [keepNewlines] */
function clean(v, max, keepNewlines = false) {
  return String(v ?? '')
    .trim()
    .replace(keepNewlines ? CTRL_KEEP_NL : CTRL_NO_NL, '')
    .replace(ZERO_WIDTH, '')
    .slice(0, max)
}

/** @param {string} s */
const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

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
  if (raw.length > MAX_BODY) return json(413, { error: 'That message is too long.' })
  /** @type {Record<string, unknown>} */
  let input
  try {
    input = JSON.parse(raw)
  } catch {
    return json(400, { error: 'Something went wrong with the form. Please try again.' })
  }
  if (!input || typeof input !== 'object') return json(400, { error: 'Something went wrong with the form. Please try again.' })

  // Honeypot filled: a bot. Answer as if it worked so it learns nothing.
  if (String(input.website ?? '') !== '') return json(200, { ok: true })

  const firstName = clean(input.firstName, MAX_NAME)
  const lastName = clean(input.lastName, MAX_NAME)
  const email = clean(input.email, MAX_EMAIL)
  const message = clean(input.message, MAX_MESSAGE, true)
  if (!firstName || !lastName || !email || !message || !EMAIL_RE.test(email)) {
    return json(400, { error: 'Add your name, a real email, and a short note.' })
  }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error('contact: RESEND_API_KEY is not set')
    return json(503, { error: 'The form is not connected yet.' })
  }

  const name = `${firstName} ${lastName}`
  const text = [`New inquiry from keybirdautomates.com`, '', `Name: ${name}`, `Email: ${email}`, '', message, '', `Press Reply to answer ${firstName} directly.`].join('\n')
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#0b1e3f">
<p style="margin:0 0 4px;color:#c2570c;font-size:12px;font-weight:bold;letter-spacing:.05em">NEW INQUIRY FROM KEYBIRDAUTOMATES.COM</p>
<p style="margin:0 0 16px"><strong>${escapeHtml(name)}</strong> &middot; <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
<div style="white-space:pre-wrap;padding:14px 16px;background:#f4f4ed;border-radius:10px">${escapeHtml(message)}</div>
<p style="margin:16px 0 0;color:#5b6475;font-size:13px">Press Reply to answer ${escapeHtml(firstName)} directly.</p>
</div>`

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || FROM,
        to: [process.env.CONTACT_TO || TO],
        reply_to: email,
        subject: `New inquiry from ${name}`,
        text,
        html,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) throw new Error(`Resend answered ${res.status}: ${await res.text().catch(() => '')}`)
    return json(200, { ok: true })
  } catch (err) {
    console.error('contact: could not send the inquiry:', err)
    return json(502, { error: 'The message could not be sent.' })
  }
}
