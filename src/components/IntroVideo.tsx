import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, LinkedinLogo, Play, SpeakerHigh } from '@/components/slab'
import { profile } from '@/data/profile'

const SRC = '/video/keybird-intro.mp4'
const POSTER = '/video/keybird-intro-poster.jpg'
const LINKEDIN = profile.socials.find((s) => s.label.startsWith('LinkedIn'))?.href

/**
 * IntroVideo - the 2:30 self-intro, on the About view.
 *
 * Autoplay: browsers only allow a video to start on its own when it is muted,
 * so it starts muted and a "Play with sound" button sits over it. That button
 * restarts it from 0:00 with sound, so the visitor never hears it from the
 * middle. It plays only while it is on screen (it pauses when scrolled away,
 * and resumes when it comes back), and once the visitor pauses it themselves
 * it never starts again on its own.
 *
 * Reduced motion: a visitor whose system asks for less motion gets the poster
 * and a play button instead of an autoplaying video.
 *
 * The frame is a fixed 16:9 box with `object-fit: contain`, so the video is
 * never cropped at any screen size.
 */
export default function IntroVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [playing, setPlaying] = useState(false)
  // Set when the visitor takes control (pause, unmute, seek): from then on the
  // scroll position never starts or stops the video.
  const userControl = useRef(false)
  // Set just before we pause it ourselves, so the pause event is not read as
  // the visitor's.
  const autoPausing = useRef(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const io = new IntersectionObserver(
      ([entry]) => {
        if (userControl.current) return
        if (entry.isIntersecting) {
          video.muted = true
          // Autoplay can still be refused (data saver, low-power mode): the
          // poster and the play button stay, which is the right fallback.
          video.play().catch(() => {})
        } else if (!video.paused) {
          autoPausing.current = true
          video.pause()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [])

  const onPause = () => {
    setPlaying(false)
    if (autoPausing.current) {
      autoPausing.current = false
      return
    }
    // A pause at the very end is the video finishing, not the visitor.
    const v = ref.current
    if (v && !v.ended) userControl.current = true
  }

  const playWithSound = () => {
    const v = ref.current
    if (!v) return
    userControl.current = true
    v.currentTime = 0
    v.muted = false
    v.volume = 1
    v.play().catch(() => {})
  }

  return (
    <section className="home__glass ivid" aria-labelledby="ivid-title">
      <div className="ivid__head">
        <span className="pgrid__eyebrow">Intro video · 2:30</span>
        <h2 className="ivid__title" id="ivid-title">
          Meet me in two and a half minutes
        </h2>
        <p className="ivid__lede">
          What I do, the systems I build and one real client project, in one short walkthrough.
        </p>
      </div>

      <div className="ivid__frame">
        <video
          ref={ref}
          className="ivid__video"
          poster={POSTER}
          muted
          playsInline
          preload="metadata"
          controls
          controlsList="nodownload"
          aria-label="Keybird's intro video"
          onPlay={() => setPlaying(true)}
          onPause={onPause}
          onVolumeChange={(e) => {
            const v = e.currentTarget
            setMuted(v.muted || v.volume === 0)
            if (!v.muted) userControl.current = true
          }}
          onSeeking={() => {
            // Our own restart in playWithSound already set this.
            if (ref.current && ref.current.currentTime > 0.5) userControl.current = true
          }}
        >
          <source src={SRC} type="video/mp4" />
          Your browser can’t play this video.{' '}
          <a href={SRC}>Open the intro video</a>.
        </video>

        {muted && (
          <button type="button" className="ivid__sound" onClick={playWithSound}>
            {playing ? (
              <SpeakerHigh size={18} weight="fill" aria-hidden="true" />
            ) : (
              <Play size={18} weight="fill" aria-hidden="true" />
            )}
            Play with sound
          </button>
        )}
      </div>

      {LINKEDIN && (
        <div className="ivid__cta">
          <p className="ivid__cta-copy">
            <strong>Leads slipping through the cracks?</strong>
            <span> Let’s connect and find where your business is losing them, and how to win them back on autopilot.</span>
          </p>
          <a
            className="ivid__cta-btn"
            href={LINKEDIN}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Connect with me on LinkedIn (opens in a new tab)"
          >
            <LinkedinLogo size={20} weight="fill" aria-hidden="true" />
            Connect with me on LinkedIn
            <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
          </a>
        </div>
      )}
    </section>
  )
}
