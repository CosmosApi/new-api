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
import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

const ARMS = 3
const TWIST = 3.45
const TILT = (63 * Math.PI) / 180
const ROLL = (-10 * Math.PI) / 180
const PATTERN_SPEED = 0.055
const RIPPLE_SPEED = 0.56
const RIPPLE_WIDTH = 0.085

interface Palette {
  /** One colour per band: outer rim → warm arms → mid → core → sparkles. */
  buckets: readonly (readonly [number, number, number])[]
  /** Per-band opacity, same order. */
  alpha: readonly number[]
  /** Core glow, from the centre outwards: colour, then opacity. */
  core: readonly (readonly [string, number])[]
  /** Outer nebula halo: colour, then opacity. */
  halo: readonly [string, number]
  /** Ripple wave ring RGB string. */
  rippleRgb: string
  /** Radius of core glow, as a share of the disc radius. */
  coreSize: number
  blend: GlobalCompositeOperation
  /** Dot size of the sparkles. */
  sparkle: number
}

// Dark theme: deep-space spiral disc — cool cyan outer rim into molten amber
// arms burning to an incandescent cream-white core.
const DARK_GALAXY: Palette = {
  buckets: [
    [118, 202, 224],
    [236, 124, 64],
    [255, 202, 152],
    [255, 242, 224],
    [255, 255, 255],
  ],
  alpha: [0.46, 0.58, 0.72, 0.86, 1],
  core: [
    ['255, 222, 182', 0.52],
    ['248, 120, 48', 0.22],
  ],
  halo: ['88, 184, 204', 0.09],
  rippleRgb: '255, 176, 112',
  coreSize: 0.34,
  blend: 'lighter',
  sparkle: 2.0,
}

// Light theme: copperplate celestial star chart — deep Prussian indigo and
// subtle teal-slate ink arms accented with warm terracotta starlight sparks.
const LIGHT_GALAXY: Palette = {
  buckets: [
    [54, 122, 138],
    [76, 94, 132],
    [40, 54, 88],
    [20, 28, 54],
    [204, 86, 42],
  ],
  alpha: [0.68, 0.78, 0.88, 0.94, 1],
  core: [
    ['246, 232, 210', 0.62],
    ['204, 116, 64', 0.14],
  ],
  halo: ['43, 143, 154', 0.06],
  rippleRgb: '198, 92, 46',
  coreSize: 0.2,
  blend: 'source-over',
  sparkle: 1.75,
}

interface GalaxyFieldProps {
  className?: string
  /** Bump to send a ring out from the centre. */
  pulse?: number
}

interface Ripple {
  x: number
  y: number
  start: number
}

function gauss() {
  return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5
}

/**
 * A tilted spiral galaxy drawn as stars on a canvas. Inner stars stream
 * through the arms faster than outer ones while the arm pattern holds.
 * Hovering quickens and brightens the disc; a click sends a density ring
 * outward that briefly lights the stars it passes.
 */
export function GalaxyField(props: GalaxyFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pulseRef = useRef<((x?: number, y?: number) => void) | null>(null)

  useEffect(() => {
    if (props.pulse) pulseRef.current?.()
  }, [props.pulse])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = 0
    let height = 0
    let count = 0
    let r = new Float32Array(0)
    let theta = new Float32Array(0)
    let z = new Float32Array(0)
    let phase = new Float32Array(0)
    let bucket = new Uint8Array(0)
    let raf = 0
    let visible = false
    let hover = 0
    let hoverTarget = 0
    let angle = 0
    let last = performance.now()
    const ripples: Ripple[] = []
    const pointer = { x: 0, y: 0, inside: false }

    const build = () => {
      count = Math.round(Math.min(13000, Math.max(5000, (width * height) / 38)))
      r = new Float32Array(count)
      theta = new Float32Array(count)
      z = new Float32Array(count)
      phase = new Float32Array(count)
      bucket = new Uint8Array(count)
      for (let i = 0; i < count; i++) {
        let rr: number
        let th: number
        if (Math.random() < 0.16) {
          rr = Math.abs(gauss()) * 0.11
          th = Math.random() * Math.PI * 2
          z[i] = gauss() * 0.05
        } else {
          rr = 0.05 + Math.pow(Math.random(), 0.76) * 0.95
          const arm = (Math.floor(Math.random() * ARMS) / ARMS) * Math.PI * 2
          th = arm + TWIST * Math.log(1 + rr * 3) + gauss() * (0.21 + rr * 0.34)
          z[i] = gauss() * 0.022 * (1 - rr)
        }
        r[i] = rr
        theta[i] = th
        phase[i] = Math.random() * Math.PI * 2
        if (Math.random() < 0.055) {
          bucket[i] = 4
        } else if (rr < 0.13) {
          bucket[i] = 3
        } else if (rr < 0.38) {
          bucket[i] = 2
        } else if (rr < 0.72) {
          bucket[i] = 1
        } else {
          bucket[i] = 0
        }
      }
    }

    const draw = (now: number) => {
      if (width === 0 || height === 0) return
      const t = now / 1000
      const cx = width * 0.5
      const cy = height * 0.66
      const radius = Math.max(width, height) * 0.62
      const cosT = Math.cos(TILT)
      const sinT = Math.sin(TILT)
      const cosR = Math.cos(ROLL)
      const sinR = Math.sin(ROLL)
      const boost = 1 + hover * 0.35
      const isDark = document.documentElement.classList.contains('dark')
      const pal = isDark ? DARK_GALAXY : LIGHT_GALAXY

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = pal.blend

      // Outer cool nebula wash + inner warm core haze on the tilted plane.
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(ROLL)
      ctx.scale(1, cosT)
      ctx.translate(-cx, -cy)

      const outerHalo = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.18,
        cx,
        cy,
        radius * 0.92
      )
      outerHalo.addColorStop(0, `rgba(${pal.halo[0]}, ${pal.halo[1] * boost})`)
      outerHalo.addColorStop(1, `rgba(${pal.halo[0]}, 0)`)
      ctx.fillStyle = outerHalo
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)

      const core = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        radius * pal.coreSize
      )
      core.addColorStop(0, `rgba(${pal.core[0][0]}, ${pal.core[0][1] * boost})`)
      core.addColorStop(
        0.42,
        `rgba(${pal.core[1][0]}, ${pal.core[1][1] * boost})`
      )
      core.addColorStop(1, `rgba(${pal.core[1][0]}, 0)`)
      ctx.fillStyle = core
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)

      // Delicate celestial guide ring on light star chart, subtle halo in dark.
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 0.68, 0, Math.PI * 2)
      ctx.strokeStyle = isDark
        ? 'rgba(255, 224, 190, 0.07)'
        : 'rgba(20, 28, 54, 0.08)'
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.restore()

      // Expanding visual ripple rings on click.
      for (const rp of ripples) {
        const age = (now - rp.start) / 1000
        if (age <= 0) continue
        const ring = age * RIPPLE_SPEED * radius
        const fade = Math.max(0, 1 - age / 2.2)
        if (fade <= 0.01) continue
        ctx.save()
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, ring, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${pal.rippleRgb}, ${fade * (isDark ? 0.34 : 0.24)})`
        ctx.lineWidth = 1.5
        ctx.stroke()
        ctx.restore()
      }

      for (let b = 0; b < pal.buckets.length; b++) {
        const [cr, cg, cb] = pal.buckets[b]
        ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`
        const baseAlpha = pal.alpha[b]
        const baseSize = b === pal.buckets.length - 1 ? pal.sparkle : 1.15
        for (let i = 0; i < count; i++) {
          if (bucket[i] !== b) continue
          const rr = r[i]
          const drift =
            Math.sin(t * (0.5 / (0.15 + rr)) * 0.3 + phase[i]) * 0.12
          const th = theta[i] + angle + drift
          const x0 = Math.cos(th) * rr
          const y0 = Math.sin(th) * rr
          const y1 = y0 * cosT - z[i] * sinT
          const depth = y0 * sinT + z[i] * cosT
          let sx = x0 * cosR - y1 * sinR
          let sy = x0 * sinR + y1 * cosR
          sx = cx + sx * radius
          sy = cy + sy * radius

          let lift = 0
          for (const rp of ripples) {
            const age = (now - rp.start) / 1000
            const ring = age * RIPPLE_SPEED * radius
            const dx = sx - rp.x
            const dy = sy - rp.y
            const d = Math.sqrt(dx * dx + dy * dy) || 1
            const band = Math.abs(d - ring) / (RIPPLE_WIDTH * radius)
            if (band < 1) {
              const k = (1 - band) * Math.max(0, 1 - age / 2.2)
              lift = Math.max(lift, k)
              sx += (dx / d) * k * 6.5
              sy += (dy / d) * k * 6.5
            }
          }
          if (pointer.inside) {
            const dx = pointer.x - sx
            const dy = pointer.y - sy
            const d2 = dx * dx + dy * dy
            if (d2 < 126 * 126) {
              const k = 1 - Math.sqrt(d2) / 126
              sx += dx * k * 0.085
              sy += dy * k * 0.085
              lift = Math.max(lift, k * 0.55)
            }
          }

          const near = 0.6 - depth * 0.4
          const tw = reduced
            ? 1
            : 0.74 + 0.26 * Math.sin(t * 2.2 + phase[i] * 3)
          ctx.globalAlpha = Math.min(
            1,
            (baseAlpha * near * tw + lift * 0.62) * boost
          )
          const s = baseSize * (0.85 + near * 0.32) * (1 + lift * 0.62)
          ctx.fillRect(sx - s / 2, sy - s / 2, s, s)
        }
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      build()
      if (reduced || !raf) draw(performance.now())
    }

    const loop = (now: number) => {
      raf = 0
      if (!visible) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      hover += (hoverTarget - hover) * 0.06
      angle += dt * PATTERN_SPEED * (1 + hover * 1.4)
      while (ripples.length && now - ripples[0].start > 2400) ripples.shift()
      draw(now)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (!raf && visible && !reduced) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    }

    pulseRef.current = (x?: number, y?: number) => {
      if (reduced) return
      ripples.push({
        x: x ?? width * 0.5,
        y: y ?? height * 0.66,
        start: performance.now(),
      })
      if (ripples.length > 4) ripples.shift()
    }

    const host = canvas.parentElement ?? canvas
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.inside = e.pointerType !== 'touch'
      hoverTarget = 1
    }
    const onLeave = () => {
      pointer.inside = false
      hoverTarget = 0
    }
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a, button')) return
      const rect = canvas.getBoundingClientRect()
      pulseRef.current?.(e.clientX - rect.left, e.clientY - rect.top)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    io.observe(canvas)
    const mo = new MutationObserver(() => {
      if (reduced || !raf) draw(performance.now())
    })
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    const onVisibility = () => {
      visible = document.visibilityState === 'visible'
      start()
    }
    document.addEventListener('visibilitychange', onVisibility)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('pointerdown', onDown)

    return () => {
      pulseRef.current = null
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('pointerdown', onDown)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn('pointer-events-none block size-full', props.className)}
    />
  )
}
