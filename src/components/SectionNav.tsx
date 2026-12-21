import { useEffect, useRef, useState } from 'react'

/**
 * SectionNav - a sticky bar of in-page links that highlights the section
 * being read. Used on the Showcase and on every case study.
 *
 * Each item points at an element id on the page. A section counts as "being
 * read" once its top passes a line a third of the way down the screen.
 * Styles: .snav in styles/case-study.css. The sections need
 * `scroll-margin-top` so a jump does not land under the bar (.snav-target).
 */

export type SectionNavItem = { id: string; label: string; index?: string }

function useActiveSection(ids: string[], resetKey?: string) {
  const [active, setActive] = useState<string | null>(null)
  const key = ids.join('|')
  useEffect(() => {
    const list = key.split('|')
    const els = list.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    const visible = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id)
          else visible.delete(e.target.id)
        }
        // The band is a thin line near the top; the first section in it wins.
        const first = list.find((id) => visible.has(id))
        if (first) setActive(first)
        else if (els[0] && els[0].getBoundingClientRect().top > window.innerHeight * 0.33) setActive(null)
      },
      { rootMargin: '-33% 0px -66% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => {
      io.disconnect()
      setActive(null)
    }
  }, [key, resetKey])
  return active
}

export default function SectionNav({ items, label, resetKey }: { items: SectionNavItem[]; label: string; resetKey?: string }) {
  const active = useActiveSection(
    items.map((i) => i.id),
    resetKey,
  )
  const navRef = useRef<HTMLElement>(null)

  // On phones the bar scrolls sideways: keep the highlighted link in view.
  useEffect(() => {
    const nav = navRef.current
    const link = active ? nav?.querySelector<HTMLElement>(`[href="#${active}"]`) : null
    if (!nav || !link) return
    const left = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2
    nav.scrollTo({ left, behavior: 'smooth' })
  }, [active])

  return (
    <nav ref={navRef} className="snav" aria-label={label}>
      {items.map((it) => {
        const on = active === it.id
        return (
          <a key={it.id} href={`#${it.id}`} className={`snav__link${on ? ' is-active' : ''}`} aria-current={on ? 'location' : undefined}>
            {it.index && <span aria-hidden="true">{it.index}</span>}
            {it.label}
          </a>
        )
      })}
    </nav>
  )
}
