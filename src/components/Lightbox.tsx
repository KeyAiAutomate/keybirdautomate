import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CaretLeft, CaretRight, MagnifyingGlassMinus, MagnifyingGlassPlus, X } from '@/components/slab'
import type { Shot } from '@/data/case-studies'

/**
 * Full-screen screenshot viewer, shared by the case studies and the Showcase.
 * Escape closes it, the arrow keys step through the set. An image is never
 * stretched past its own pixels; one bigger than the box can be viewed at 100%.
 */
export default function Lightbox({ shots, index, onClose, onStep }: { shots: Shot[]; index: number; onClose: () => void; onStep: (d: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const shot = shots[index]
  // Keyed by src, so stepping to another screenshot starts fitted again.
  const [fitsSrc, setFitsSrc] = useState<string | null>(null)
  const [zoomSrc, setZoomSrc] = useState<string | null>(null)
  const canZoom = fitsSrc !== shot.src
  const zoomed = zoomSrc === shot.src
  const toggleZoom = () => setZoomSrc(zoomed ? null : shot.src)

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
        <div className={`cs-lightbox__scroll${zoomed ? ' is-zoomed' : ''}`}>
          <img
            src={shot.src}
            alt={shot.alt}
            width={shot.w}
            height={shot.h}
            className={canZoom ? 'can-zoom' : undefined}
            onLoad={(e) => {
              // Already shown at full size: nothing to zoom into.
              if (e.currentTarget.clientWidth >= shot.w - 2) setFitsSrc(shot.src)
            }}
            onClick={canZoom ? toggleZoom : undefined}
          />
        </div>
        <figcaption>
          <span className="cs-lightbox__count">
            {index + 1} / {shots.length}
          </span>
          {shot.caption}
          {canZoom && (
            <button type="button" className="cs-lightbox__zoom" onClick={toggleZoom} aria-pressed={zoomed}>
              {zoomed ? <MagnifyingGlassMinus size={14} weight="bold" aria-hidden="true" /> : <MagnifyingGlassPlus size={14} weight="bold" aria-hidden="true" />}
              {zoomed ? 'Fit to screen' : 'View at 100%'}
            </button>
          )}
        </figcaption>
      </figure>
    </div>,
    document.body,
  )
}
