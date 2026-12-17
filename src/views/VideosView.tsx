import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, CheckCircle, Flask, Play } from '@/components/slab'
import { WALKTHROUGHS, type Walkthrough } from '@/data/videos'

/**
 * VideosView - /videos: recorded GoHighLevel walkthroughs.
 *
 * A video plays from YouTube (unlisted) through the IFrame Player API, or from
 * a file the site serves when it has `src`. Each
 * has a chapter list beside it: a click jumps to that moment and plays, and
 * the chapter being played is highlighted. Starting one video pauses the
 * other. Uses the case-study frame and type (case-study.css);
 * videos.css adds the player layout and the chapter list.
 */

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/* ---------- YouTube IFrame Player API (only the parts used here) ---------- */
type YTPlayer = {
  getCurrentTime: () => number
  seekTo: (s: number, allowSeekAhead: boolean) => void
  playVideo: () => void
  pauseVideo: () => void
  destroy: () => void
}
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string
      host?: string
      playerVars?: Record<string, number | string>
      events?: { onStateChange?: (e: { data: number }) => void }
    },
  ) => YTPlayer
  PlayerState: { PLAYING: number }
}
declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let ytReady: Promise<YTNamespace> | null = null
function loadYouTube(): Promise<YTNamespace> {
  if (ytReady) return ytReady
  ytReady = new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT)
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      if (window.YT) resolve(window.YT)
    }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.async = true
    document.head.appendChild(s)
  })
  return ytReady
}

// Every player on the page, so starting one can pause the others.
const players = new Set<YTPlayer>()

function VideoBlock({ v, index }: { v: Walkthrough; index: number }) {
  const mount = useRef<HTMLDivElement>(null)
  const player = useRef<YTPlayer | null>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    let cancelled = false
    let timer = 0

    const tick = () => {
      const now = player.current?.getCurrentTime() ?? 0
      let i = 0
      v.chapters.forEach((c, n) => {
        if (c.t <= now + 0.25) i = n
      })
      setActive(i)
    }

    const onPlaying = (p: YTPlayer) => {
      // Only one video plays at a time.
      players.forEach((other) => {
        if (other !== p) other.pauseVideo()
      })
      timer = window.setInterval(tick, 500)
    }

    // A video file served by the site: wrap the <video> element in the same
    // small interface as the YouTube player so chapters work the same way.
    if (v.src && mount.current) {
      const el = document.createElement('video')
      el.src = v.src
      if (v.poster) el.poster = v.poster
      el.controls = true
      el.playsInline = true
      el.preload = 'metadata'
      const p: YTPlayer = {
        getCurrentTime: () => el.currentTime,
        seekTo: (t) => {
          el.currentTime = t
        },
        playVideo: () => void el.play().catch(() => {}),
        pauseVideo: () => el.pause(),
        destroy: () => {
          el.pause()
          el.remove()
        },
      }
      el.addEventListener('play', () => {
        window.clearInterval(timer)
        onPlaying(p)
      })
      el.addEventListener('pause', () => window.clearInterval(timer))
      el.addEventListener('seeked', tick)
      mount.current.appendChild(el)
      player.current = p
      players.add(p)
    } else void loadYouTube().then((YT) => {
      if (cancelled || !mount.current) return
      // YouTube replaces the element it is given with its iframe, so hand it a
      // child React does not manage.
      const slot = document.createElement('div')
      mount.current.appendChild(slot)
      const p = new YT.Player(slot, {
        videoId: v.youtubeId ?? '',
        host: 'https://www.youtube-nocookie.com',
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
        events: {
          onStateChange: (e) => {
            window.clearInterval(timer)
            if (e.data === YT.PlayerState.PLAYING) onPlaying(p)
            tick()
          },
        },
      })
      player.current = p
      players.add(p)
    })

    return () => {
      cancelled = true
      window.clearInterval(timer)
      if (player.current) {
        players.delete(player.current)
        player.current.destroy()
        player.current = null
      }
    }
  }, [v])

  const jump = (t: number) => {
    const p = player.current
    if (!p) return
    p.seekTo(t, true)
    p.playVideo()
    setActive(v.chapters.findIndex((c) => c.t === t))
  }

  return (
    <section className="cs-section vw-video" id={v.id} aria-labelledby={`${v.id}-title`}>
      <header className="cs-section__head">
        <span className="cs-eyebrow">
          Video {index + 1} · {v.length}
        </span>
        <h2 className="cs-h2" id={`${v.id}-title`}>
          {v.title}
        </h2>
        <p className="cs-lede">{v.summary}</p>
      </header>

      <div className="vw-player">
        <div ref={mount} className="vw-frame" aria-label={`Video: ${v.title}`} />
        <nav className="vw-chapters" aria-label={`Chapters: ${v.title}`}>
          <h3 className="vw-chapters__title">Chapters</h3>
          <ol>
            {v.chapters.map((c, n) => (
              <li key={c.t}>
                <button
                  type="button"
                  className={`vw-chapter${n === active ? ' is-active' : ''}`}
                  aria-current={n === active ? 'step' : undefined}
                  onClick={() => jump(c.t)}
                >
                  <span className="vw-chapter__t">{clock(c.t)}</span>
                  <span className="vw-chapter__label">{c.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="cs-benefits">
        {v.notes.map((note) => (
          <div key={note.title} className="cs-card cs-card--good">
            <CheckCircle size={18} weight="duotone" className="cs-card__icon" aria-hidden="true" />
            <h3 className="cs-h3">{note.title}</h3>
            {note.body && <p>{note.body}</p>}
            {note.points && (
              <ul className="vw-points">
                {note.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export default function VideosView() {
  useEffect(() => {
    const prev = document.title
    document.title = `Videos - ${prev}`
    return () => {
      document.title = prev
    }
  }, [])

  return (
    <article className="cs vw" aria-labelledby="videos-title">
      <header className="vw-head">
        <span className="cs-eyebrow">Videos</span>
        <h1 className="cs-title" id="videos-title">
          Watch how I build and fix GoHighLevel systems.
        </h1>
        <p className="cs-lede">
          The first video shows a full lead follow-up system, from the website form to the review request. The second shows how I find and fix a workflow that stops working. Click any chapter to jump to that part of the video.
        </p>
        <ul className="vw-jump" role="list" aria-label="Jump to a video">
          {WALKTHROUGHS.map((v, i) => (
            <li key={v.id}>
              <a href={`#${v.id}`} onClick={(e) => {
                // The panel, not the document, scrolls on desktop: scroll the
                // section into view instead of relying on the hash.
                e.preventDefault()
                document.getElementById(v.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}>
                <Play size={13} weight="fill" aria-hidden="true" />
                {i + 1}. {v.title}
                <span className="vw-jump__len">{v.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </header>

      {WALKTHROUGHS.map((v, i) => (
        <VideoBlock key={v.id} v={v} index={i} />
      ))}

      <p className="cs-note">
        <Flask size={15} weight="duotone" aria-hidden="true" />
        <span>
          <strong>About the examples.</strong> Oakridge Realty is a sample business I set up to build and test this system from start to finish. The people in the videos are made up.
        </span>
      </p>

      <aside className="cs-cta">
        <div>
          <h2 className="cs-cta__title">Want a system like this in your business?</h2>
          <p>Book a free call. I will look at how your leads come in today and show you where automation would help most.</p>
        </div>
        <div className="cs-cta__actions">
          <Link to="/contact" className="cs-btn cs-btn--primary">
            <CalendarCheck size={15} weight="duotone" aria-hidden="true" />
            Book a free call
          </Link>
          <Link to="/projects" className="cs-btn">
            See the projects
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </Link>
        </div>
      </aside>
    </article>
  )
}
