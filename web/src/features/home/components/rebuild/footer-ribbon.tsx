/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { useEffect, useId, useRef } from 'react'

const cycleMs = 6000
const defaultCount = 33
const fold = [
  0, 0, 0, -14, 0, -11, 0, -11, 0, -11, 0, 7, 0, 7, 0, 7, 18, 0, 0, 0,
]

// Interpolate the two silk edges. The inner strands bend at the fold.
function ribbonPath(phase: number, count: number): string {
  const pulse = Math.sin(Math.PI * phase)
  const rise = pulse * pulse
  const wave = Math.sin(2 * Math.PI * phase) * pulse
  const top = [
    5,
    91 + wave * 8,
    87,
    -65 + rise * 34,
    128,
    81 + wave * 24,
    227,
    81 + wave * 24,
    284,
    81 + wave * 24,
    310 + wave * 24,
    38 + rise * 34,
    350 + wave * 24,
    45 + rise * 34,
    426,
    58 + rise * 34,
    449,
    182 - rise * 39,
    495,
    130 - wave * 11,
  ]
  const bottom = [
    5,
    133 - wave * 8,
    113,
    128 - rise * 40,
    153,
    244 - wave * 31,
    227,
    166 - wave * 31,
    287,
    103 - wave * 31,
    326 + wave * 26,
    11 + rise * 12,
    384 + wave * 26,
    11 + rise * 12,
    440,
    11 + rise * 12,
    459,
    78 + wave * 18,
    495,
    91 + wave * 18,
  ]
  let d = ''
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1)
    const lift = Math.sin(t * Math.PI)
    for (let j = 0; j < top.length; j++) {
      const value = top[j] + (bottom[j] - top[j]) * t + fold[j] * lift
      if (j === 0) d += 'M'
      else if (j === 2) d += 'C'
      else d += ' '
      d += Math.round(value * 100) / 100
    }
  }
  return d
}

const initialPath = ribbonPath(0, defaultCount)

export function FooterRibbon() {
  const gradient = useId()
  const strands = useRef<SVGPathElement>(null)

  useEffect(() => {
    const path = strands.current
    const svg = path?.ownerSVGElement
    if (!path || !svg) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = typeof IntersectionObserver === 'undefined'
    let count = defaultCount
    let elapsed = 0
    let last: number | undefined
    let frame = 0

    const paint = () => {
      path.setAttribute('d', ribbonPath(elapsed / cycleMs, count))
    }
    const tick = (now: number) => {
      if (last !== undefined) elapsed = (elapsed + now - last) % cycleMs
      last = now
      paint()
      frame = requestAnimationFrame(tick)
    }
    const syncPlayback = () => {
      cancelAnimationFrame(frame)
      last = undefined
      if (reduced.matches) {
        elapsed = 0
        paint()
      } else if (visible && !document.hidden) {
        frame = requestAnimationFrame(tick)
      }
    }

    const visibility =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            syncPlayback()
          })
    const size = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      let nextCount = defaultCount
      if (width < 156) nextCount = 21
      else if (width < 204) nextCount = 27
      if (nextCount === count) return
      count = nextCount
      path.setAttribute('stroke-width', String(50 / count))
      paint()
    })

    size.observe(svg)
    visibility?.observe(svg)
    document.addEventListener('visibilitychange', syncPlayback)
    reduced.addEventListener('change', syncPlayback)
    syncPlayback()
    return () => {
      cancelAnimationFrame(frame)
      visibility?.disconnect()
      size.disconnect()
      document.removeEventListener('visibilitychange', syncPlayback)
      reduced.removeEventListener('change', syncPlayback)
    }
  }, [])

  return (
    <div className='footer-ribbon' aria-hidden='true'>
      <div className='ribbon-wordmark'>
        <span>Pico</span>
        <svg viewBox='0 0 500 200' fill='none'>
          <defs>
            <linearGradient
              id={gradient}
              gradientUnits='userSpaceOnUse'
              x1='13'
              x2='487'
            >
              <stop stopColor='var(--ribbon-shadow)' />
              <stop offset='.36' stopColor='var(--ribbon-color)' />
              <stop offset='.52' stopColor='var(--ribbon-shadow)' />
              <stop offset='.76' stopColor='var(--ribbon-color)' />
              <stop offset='1' stopColor='var(--ribbon-shadow)' />
            </linearGradient>
          </defs>
          <path
            ref={strands}
            d={initialPath}
            stroke={`url(#${gradient})`}
            strokeWidth={50 / defaultCount}
            strokeLinecap='round'
          />
        </svg>
        <span>Router</span>
      </div>
    </div>
  )
}
