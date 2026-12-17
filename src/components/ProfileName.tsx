import { profile } from '@/data/profile'

/**
 * The name on one line, always. The middle part is its own span so fit.css can
 * drop it where space is tight; first and last name stay.
 */
export default function ProfileName() {
  const parts = profile.name.split(' ')
  const first = parts[0]
  const middle = parts.slice(1, -1).join(' ')
  const last = parts.length > 1 ? parts[parts.length - 1] : ''
  return (
    <span className="pname">
      {first}
      {middle && <span className="pname__middle"> {middle}</span>}
      {last && ` ${last}`}
    </span>
  )
}
