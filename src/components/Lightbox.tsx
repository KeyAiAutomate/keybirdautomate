import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { CaretLeft, CaretRight, X } from '@/components/slab'
import type { Shot } from '@/data/case-studies'

/**
 * Full-screen screenshot viewer, shared by the case studies and the Showcase.
 * Escape closes it, the arrow keys step through the set.
 */
export default function Lightbox({ shots, index, onClose, onStep }: { shots: Shot[]; index: number; onClose: () => void; onStep: (d: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const shot = shots[index]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onStep(1)
      if (e.key === 'ArrowLeft') onStep(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => closeRef.current?.focus())
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, onStep])

  return createPortal(
    <div
      className="cs-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={shot.alt}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <button ref={closeRef} type="button" className="cs-lightbox__btn cs-lightbox__close" onClick={onClose} aria-label="Close">
        <X size={18} weight="bold" />
      </button>
      {shots.length > 1 && (
        <>
          <button type="button" className="cs-lightbox__btn cs-lightbox__prev" onClick={() => onStep(-1)} aria-label="Previous screenshot">
            <CaretLeft size={20} weight="bold" />
          </button>
          <button type="button" className="cs-lightbox__btn cs-lightbox__next" onClick={() => onStep(1)} aria-label="Next screenshot">
            <CaretRight size={20} weight="bold" />
          </button>
        </>
      )}
      <figure className="cs-lightbox__figure">
        <div className="cs-lightbox__scroll">
          <img src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} />
        </div>
        <figcaption>
          <span className="cs-lightbox__count">
            {index + 1} / {shots.length}
          </span>
          {shot.caption}
        </figcaption>
      </figure>
    </div>,
    document.body,
  )
}
