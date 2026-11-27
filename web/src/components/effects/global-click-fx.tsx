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

interface Spark {
  angle: number
  dist: number
  len: number
  accent: boolean
}

interface Burst {
  x: number
  y: number
  born: number
  rotation: number
  sparks: Spark[]
}

const BURST_DURATION_MS = 560
const MAX_BURSTS = 10

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3
}

function easeOutQuart(t: number): number {
  return 1 - (1 - t) ** 4
}

/**
 * Global precision click FX: a subtle quantum reticle ring, rotating dashed
 * orbital arc, and directional micro-sparks painted on a 60fps canvas overlay.
 * Automatically stops its animation loop when idle (0% CPU between clicks) and
 * disables itself when prefers-reduced-motion is active.
 */
export function GlobalClickFX() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    const bursts: Burst[] = []

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }

    const draw = (now: number) => {
      raf = 0
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const isDark = document.documentElement.classList.contains('dark')
      const primaryRgb = isDark ? '255, 154, 92' : '232, 110, 48'
      const cyanRgb = isDark ? '126, 208, 212' : '43, 143, 154'
      const coreRgb = isDark ? '255, 246, 236' : '232, 110, 48'

      for (let i = bursts.length - 1; i >= 0; i--) {
        const burst = bursts[i]
        const raw = (now - burst.born) / BURST_DURATION_MS
        if (raw >= 1) {
          bursts.splice(i, 1)
          continue
        }

        const p = easeOutCubic(raw)
        const pFast = easeOutQuart(raw)
        const fade = 1 - raw

        // 1. Crisp core flash
        if (raw < 0.35) {
          const coreAlpha = (1 - raw / 0.35) * (isDark ? 0.8 : 0.65)
          const coreR = 2.5 + pFast * 8
          const grad = ctx.createRadialGradient(
            burst.x,
            burst.y,
            0,
            burst.x,
            burst.y,
            coreR
          )
          grad.addColorStop(0, `rgba(${coreRgb}, ${coreAlpha})`)
          grad.addColorStop(1, `rgba(${primaryRgb}, 0)`)
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(burst.x, burst.y, coreR, 0, Math.PI * 2)
          ctx.fill()
        }

        // 2. Primary expanding shock ring
        const ringR = 6 + p * 34
        ctx.strokeStyle = `rgba(${primaryRgb}, ${fade * (isDark ? 0.72 : 0.58)})`
        ctx.lineWidth = Math.max(0.7, (1 - p) * 2)
        ctx.setLineDash([])
        ctx.beginPath()
        ctx.arc(burst.x, burst.y, ringR, 0, Math.PI * 2)
        ctx.stroke()

        // 3. Secondary rotating segmented tech reticle arc
        const arcR = 10 + pFast * 44
        const spin = burst.rotation + p * 0.9
        ctx.strokeStyle = `rgba(${cyanRgb}, ${fade * (isDark ? 0.65 : 0.52)})`
        ctx.lineWidth = 1.15
        ctx.setLineDash([7, 7])
        ctx.beginPath()
        ctx.arc(burst.x, burst.y, arcR, spin, spin + Math.PI * 1.45)
        ctx.stroke()
        ctx.setLineDash([])

        // 4. Precision micro-spark vectors
        ctx.lineCap = 'round'
        for (const spark of burst.sparks) {
          const travel = 7 + pFast * spark.dist
          const tail = Math.max(0, travel - spark.len * (1 - raw * 0.65))
          const cos = Math.cos(spark.angle)
          const sin = Math.sin(spark.angle)
          const x1 = burst.x + cos * tail
          const y1 = burst.y + sin * tail
          const x2 = burst.x + cos * travel
          const y2 = burst.y + sin * travel

          ctx.strokeStyle = spark.accent
            ? `rgba(${cyanRgb}, ${fade * (isDark ? 0.85 : 0.7)})`
            : `rgba(${primaryRgb}, ${fade * (isDark ? 0.9 : 0.75)})`
          ctx.lineWidth = spark.accent ? 1.25 : 1.5
          ctx.beginPath()
          ctx.moveTo(x1, y1)
          ctx.lineTo(x2, y2)
          ctx.stroke()
        }
      }

      if (bursts.length > 0) {
        raf = requestAnimationFrame(draw)
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      if (motionQuery.matches || event.button !== 0) return

      const count = 8
      const baseAngle = Math.random() * Math.PI * 2
      const sparks: Spark[] = Array.from({ length: count }, (_, idx) => ({
        angle: baseAngle + (idx / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.28,
        dist: 26 + Math.random() * 20,
        len: 5 + Math.random() * 5,
        accent: idx % 2 === 1,
      }))

      bursts.push({
        x: event.clientX,
        y: event.clientY,
        born: performance.now(),
        rotation: Math.random() * Math.PI * 2,
        sparks,
      })
      if (bursts.length > MAX_BURSTS) {
        bursts.shift()
      }
      if (!raf) {
        raf = requestAnimationFrame(draw)
      }
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 z-[9999]'
    />
  )
}
