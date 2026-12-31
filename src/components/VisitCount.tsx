import { useEffect, useState } from 'react'
import { Eye } from '@/components/slab'
import { totalVisits } from '@/lib/visits'

/** "1,234 total visits". Empty until the number arrives; the space is reserved. */
export default function VisitCount() {
  const [total, setTotal] = useState<number | null>(null)
  useEffect(() => {
    void totalVisits().then(setTotal)
  }, [])
  return (
    <span className="visits">
      {total !== null && (
        <>
          <Eye size={15} weight="fill" aria-hidden="true" />
          {total.toLocaleString('en-US')} total {total === 1 ? 'visit' : 'visits'}
        </>
      )}
    </span>
  )
}
