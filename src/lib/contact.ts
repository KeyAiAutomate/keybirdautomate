import { profile } from '@/data/profile'

/**
 * Contact submission.
 *
 * In production the form posts to VITE_CONTACT_ENDPOINT (.env.production:
 * /api/contact, the Vercel function in api/contact.js that emails the inquiry
 * to Gmail through Resend). It answers 2xx when sent, or 400 { "error": "..." } for a
 * field the visitor can fix, which is shown as-is.
 *
 * Any other failure (Resend down, the function not configured, no network) must
 * not lose the lead: the result falls back to an email the visitor sends
 * themselves, with `fallback: true` so the sent screen explains why.
 *
 * With the variable unset (npm run dev) there is no backend at all, and the
 * form opens a Gmail compose window in a new tab, addressed to profile.email,
 * with a mailto: link for any other mail app.
 */

export const ENDPOINT: string = import.meta.env.VITE_CONTACT_ENDPOINT ?? ''
export const RECIPIENT = profile.email

export const MAX_NAME = 80
export const MAX_EMAIL = 254
export const MAX_MESSAGE = 5000

// Built from \u escapes so the source stays pure ASCII.
// Control chars U+0000-U+001F and U+007F; when newlines are allowed, tab,
// LF and CR survive. Zero-width and bidi marks always go.
const CTRL_NO_NL = new RegExp('[\\u0000-\\u001F\\u007F]', 'g')
const CTRL_KEEP_NL = new RegExp('[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F]', 'g')
const ZERO_WIDTH = new RegExp('[\\u200B-\\u200F\\u202A-\\u202E\\u2060\\uFEFF]', 'g')

export function sanitize(input: string, allowNewlines = false): string {
  const controls = allowNewlines ? CTRL_KEEP_NL : CTRL_NO_NL
  return input.replace(controls, '').replace(ZERO_WIDTH, '')
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type Lead = {
  firstName: string
  lastName: string
  email: string
  message: string
  /** Honeypot. Empty for a person; your backend should drop anything else. */
  website: string
}

export type SubmitResult =
  | { via: 'webhook' }
  | { via: 'gmail'; gmailHref: string; mailtoHref: string; opened: boolean; fallback?: boolean }

/** Read, trim, cap and sanitise the four fields. Returns null if a required
 *  field is missing or the email does not look like one. */
export function readLead(data: FormData): Lead | null {
  const firstName = sanitize(String(data.get('firstName') ?? '').trim()).slice(0, MAX_NAME)
  const lastName = sanitize(String(data.get('lastName') ?? '').trim()).slice(0, MAX_NAME)
  const email = sanitize(String(data.get('email') ?? '').trim()).slice(0, MAX_EMAIL)
  const message = sanitize(String(data.get('message') ?? '').trim(), true).slice(0, MAX_MESSAGE)
  if (!firstName || !lastName || !email || !message || !EMAIL_RE.test(email)) return null
  const website = String(data.get('website') ?? '')
  return { firstName, lastName, email, message, website }
}

export class SubmitError extends Error {}

/** The visitor's own email, pre-written: a Gmail link and a mailto: link. */
function emailLinks(lead: Lead) {
  const subject = `Project inquiry from ${lead.firstName} ${lead.lastName}`
  const body = [`Name: ${lead.firstName} ${lead.lastName}`, `Email: ${lead.email}`, '', lead.message].join('\n')
  // encodeURIComponent on every value blocks header injection (CR/LF) and
  // parameter smuggling via & or ?.
  const to = encodeURIComponent(RECIPIENT)
  const su = encodeURIComponent(subject)
  const bd = encodeURIComponent(body)
  return {
    gmailHref: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${bd}`,
    mailtoHref: `mailto:${to}?subject=${su}&body=${bd}`,
  }
}

export async function submitLead(lead: Lead): Promise<SubmitResult> {
  if (ENDPOINT) {
    let res: Response | null = null
    try {
      res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead),
      })
    } catch {
      // No network or the request was blocked: fall through to email.
    }
    if (res?.ok) return { via: 'webhook' }
    if (res?.status === 400) {
      const body = await res.json().catch(() => null)
      throw new SubmitError(body?.error || 'Check the form and try again.')
    }
    // After an await a new tab would be blocked, so none is opened: the sent
    // screen shows the links to press instead.
    return { via: 'gmail', ...emailLinks(lead), opened: false, fallback: true }
  }

  const { gmailHref, mailtoHref } = emailLinks(lead)
  // Runs before any await, so it still counts as the click that sent the
  // form and popup blockers let the tab through. If one blocks it anyway,
  // the sent screen shows the same link to press by hand.
  // Not the 'noopener' feature: with it window.open always returns null, and
  // a blocked tab could not be told apart. Cut the opener by hand instead.
  const tab = window.open(gmailHref, '_blank')
  if (tab) tab.opener = null
  return { via: 'gmail', gmailHref, mailtoHref, opened: tab !== null }
}
