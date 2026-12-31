/**
 * The visit counter: tells /api/visit that someone arrived and reads the total.
 * Counted once per tab session; api/visit.js and the Apps Script behind it
 * leave out repeats and bots.
 *
 * Opening the site once with ?me=1 marks this browser as the owner's: it still
 * shows the total but is never counted or emailed. ?me=0 undoes that.
 */
const ENDPOINT = '/api/visit'
const OWNER_KEY = 'kv-owner'
const TOTAL_KEY = 'kv-visits'

function isOwner(): boolean {
  const me = new URLSearchParams(window.location.search).get('me')
  if (me === '1') localStorage.setItem(OWNER_KEY, '1')
  if (me === '0') localStorage.removeItem(OWNER_KEY)
  return localStorage.getItem(OWNER_KEY) !== null
}

async function load(): Promise<number | null> {
  try {
    const owner = isOwner()
    const saved = sessionStorage.getItem(TOTAL_KEY)
    if (saved && !owner) return Number(saved)
    const from = document.referrer ? new URL(document.referrer).host : ''
    const res = await fetch(
      ENDPOINT,
      owner
        ? undefined
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: window.location.pathname, referrer: from === window.location.host ? '' : from }),
          },
    )
    const { total } = await res.json()
    if (!res.ok || typeof total !== 'number') return null
    sessionStorage.setItem(TOTAL_KEY, String(total))
    return total
  } catch {
    // Offline, blocked storage or no backend (npm run dev): show no counter.
    return null
  }
}

let visit: Promise<number | null> | undefined

/** One request per page load, however many counters are on screen. */
export const totalVisits = () => (visit ??= load())
