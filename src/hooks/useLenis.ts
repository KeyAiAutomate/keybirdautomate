import { useEffect } from 'react'
import { applyShellScroller } from '@/lib/scrolltrigger'

/**
 * The shell pins the page to the viewport and scrolls this element instead of
 * the document, so every scroll read - Lenis, ScrollTrigger, the nav progress -
 * has to be pointed at it rather than at `window`.
 */
export const SCROLLER_ID = 'main-content'

export function getScroller(): HTMLElement | null {
  return document.getElementById(SCROLLER_ID)
}

// The live Lenis instance, so a route change can reset it (see resetScroll).
let active: { scrollTo: (t: number, o: { immediate: boolean; force: boolean }) => void } | null = null

/**
 * Jump to the top of the page. Lenis keeps its own copy of the position, so
 * a plain `scrollTo` on the panel can be undone by an animation in flight:
 * reset both.
 */
export function resetScroll() {
  getScroller()?.scrollTo({ top: 0, behavior: 'auto' })
  active?.scrollTo(0, { immediate: true, force: true })
}

/**
 * Smooth-scroll the entire page with Lenis and feed every scroll tick to
 * GSAP ScrollTrigger so any pin / scrub animation reads the smoothed
 * position rather than the raw native scroll.
 *
 * This is the standard Lenis + GSAP integration pattern documented at
 * https://lenis.darkroom.engineering/. Without this wiring, ScrollTrigger
 * would compute progress against the pre-smoothed native scrollY and
 * pinned elements would jitter.
 *
 * Reduced-motion users skip Lenis entirely and let the browser do native
 * scrolling so nothing forces inertia on them.
 *
 * Lenis + GSAP are dynamically imported here (and in PainPoints) so the
 * ~80KB of scroll-engine JS is code-split out and NEVER fetched on touch
 * devices, which use native momentum scroll instead.
 */
type Mode = 'none' | 'document' | 'panel'

export function useLenis() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Which scroll engine fits the window right now:
    // - 'none': phones/tablets (`(pointer: coarse) and (hover: none)`, which
    //   still lets touch-screen laptops through), reduced motion, and any
    //   window under 900px, where native scroll feels direct.
    // - 'document': 900-1099px, the shell dissolves and the page scrolls.
    // - 'panel': 1100px and up, `#main-content` is the scroller.
    //
    // This is re-checked on every resize. Deciding once at mount left Lenis
    // bound to the panel after a desktop window was narrowed below 1100px,
    // where the panel no longer scrolls, and the wheel stopped working.
    const getMode = (): Mode => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'none'
      if (window.matchMedia('(pointer: coarse) and (hover: none)').matches) return 'none'
      if (window.innerWidth < 900) return 'none'
      return window.innerWidth >= 1100 && getScroller() ? 'panel' : 'document'
    }

    let mode: Mode = 'none'
    let generation = 0
    let teardown = () => {}

    const start = (next: Mode) => {
      teardown()
      teardown = () => {}
      mode = next
      const gen = ++generation
      if (next === 'none') return

      void (async () => {
        const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
          import('lenis'),
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ])
        // A newer resize (or unmount) replaced this setup while it loaded.
        if (gen !== generation) return
        gsap.registerPlugin(ScrollTrigger)
        applyShellScroller(ScrollTrigger)

        // The panel is its own `content` and the limit is read live
        // (naiveDimensions). The route inside the panel is swapped on every
        // navigation and may not have mounted yet when this runs (lazy
        // views): pointing Lenis at the panel's first child froze the wheel
        // on a direct load and kept the previous page's height.
        const panel = getScroller()

        const lenis = new Lenis({
          ...(next === 'panel' && panel ? { wrapper: panel, content: panel } : {}),
          naiveDimensions: true,
          // Short duration + steep exponential easing: smooths the wheel's
          // step jumps but settles fast enough not to feel heavy.
          duration: 0.9,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -12 * t)),
          smoothWheel: true,
          wheelMultiplier: 1,
          touchMultiplier: 1.5,
        })

        active = lenis

        // Hand every Lenis scroll update to ScrollTrigger.
        lenis.on('scroll', ScrollTrigger.update)

        // Drive Lenis from GSAP's ticker so RAF stays unified.
        const tick = (time: number) => {
          lenis.raf(time * 1000)
        }
        gsap.ticker.add(tick)
        gsap.ticker.lagSmoothing(0)

        // Intercept in-page anchor clicks (#about, #works, #contact, etc.)
        // and smooth-scroll via Lenis instead of letting the browser hard-jump.
        const NAV_OFFSET = -88 // height of the floating nav pill + breathing room
        const onAnchorClick = (e: MouseEvent) => {
          // Honor modifier keys (open in new tab, etc.)
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
          const link = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]')
          if (!link) return
          const href = link.getAttribute('href')
          if (!href || href === '#') return
          // Let the skip link route through native focus management.
          if (href === `#${SCROLLER_ID}`) return

          if (href === '#top') {
            e.preventDefault()
            lenis.scrollTo(0, { duration: 1.1 })
            history.replaceState(null, '', ' ')
            return
          }
          const target = document.querySelector(href) as HTMLElement | null
          if (!target) return
          e.preventDefault()
          lenis.scrollTo(target, { offset: NAV_OFFSET, duration: 1.1 })
          history.replaceState(null, '', href)
        }
        document.addEventListener('click', onAnchorClick)

        teardown = () => {
          document.removeEventListener('click', onAnchorClick)
          gsap.ticker.remove(tick)
          if (active === lenis) active = null
          lenis.destroy()
        }
      })()
    }

    start(getMode())

    let timer = 0
    const onResize = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const next = getMode()
        if (next !== mode) start(next)
      }, 150)
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      window.clearTimeout(timer)
      generation++
      teardown()
    }
  }, [])
}
