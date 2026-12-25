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

const FRAME = 1000 / 30
const ACCENT = '201, 100, 66'
const INK = '20, 20, 20'
const SPARK = '217, 119, 87'

type Particle = {
  x: number
  y: number
  velocityX: number
  velocityY: number
  size: number
  phase: number
  accent: boolean
}

export function AuthMesh() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: 0, y: 0, active: false }
    let particles: Particle[] = []
    let raf = 0
    let width = 0
    let height = 0
    let last = 0
    let running = false

    const draw = (now: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height)
      if (pointer.active) {
        ctx.strokeStyle = `rgba(${ACCENT}, 0.24)`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(pointer.x - 8, pointer.y)
        ctx.lineTo(pointer.x + 8, pointer.y)
        ctx.moveTo(pointer.x, pointer.y - 8)
        ctx.lineTo(pointer.x, pointer.y + 8)
        ctx.stroke()
      }

      particles.forEach((particle, index) => {
        if (animate) {
          particle.x += particle.velocityX * FRAME
          particle.y += particle.velocityY * FRAME
          if (particle.x < -8) particle.x = width + 8
          if (particle.x > width + 8) particle.x = -8
          if (particle.y < -8) particle.y = height + 8
          if (particle.y > height + 8) particle.y = -8
        }

        for (let next = index + 1; next < particles.length; next += 1) {
          const other = particles[next]
          const dx = other.x - particle.x
          const dy = other.y - particle.y
          const dist = Math.hypot(dx, dy)
          if (dist >= 132) continue
          ctx.strokeStyle = `rgba(${INK}, ${(1 - dist / 132) * 0.14})`
          ctx.lineWidth = 0.7
          ctx.beginPath()
          ctx.moveTo(particle.x, particle.y)
          ctx.lineTo(other.x, other.y)
          ctx.stroke()
          if ((index + next) % 23 === 0) {
            const t = (0.00014 * now + particle.phase) % 1
            ctx.fillStyle = `rgba(${SPARK}, 0.82)`
            ctx.fillRect(particle.x + dx * t - 1, particle.y + dy * t - 1, 2, 2)
          }
        }

        if (pointer.active) {
          const dist = Math.hypot(
            pointer.x - particle.x,
            pointer.y - particle.y
          )
          if (dist < 176) {
            ctx.strokeStyle = `rgba(${ACCENT}, ${(1 - dist / 176) * 0.36})`
            ctx.lineWidth = 0.85
            ctx.beginPath()
            ctx.moveTo(particle.x, particle.y)
            ctx.lineTo(pointer.x, pointer.y)
            ctx.stroke()
          }
        }

        const alpha = 0.52 + 0.2 * Math.sin(0.0012 * now + particle.phase)
        ctx.save()
        ctx.translate(particle.x, particle.y)
        ctx.rotate(Math.PI / 4)
        ctx.fillStyle = `rgba(${particle.accent ? ACCENT : INK}, ${alpha})`
        ctx.fillRect(
          -particle.size / 2,
          -particle.size / 2,
          particle.size,
          particle.size
        )
        ctx.restore()
      })
    }

    const loop = (now: number) => {
      if (!running) return
      if (now - last >= FRAME) {
        draw(now, true)
        last = now
      }
      raf = window.requestAnimationFrame(loop)
    }

    const stop = () => {
      running = false
      window.cancelAnimationFrame(raf)
    }

    const resume = () => {
      stop()
      if (document.hidden || reduce.matches) {
        draw(performance.now(), false)
        return
      }
      running = true
      last = 0
      raf = window.requestAnimationFrame(loop)
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round((width * height) / 19000)
      const max = width < 640 ? 34 : 72
      particles = Array.from(
        { length: Math.max(24, Math.min(max, count)) },
        () => {
          const angle = Math.random() * Math.PI * 2
          const speed = 0.008 + 0.014 * Math.random()
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            velocityX: Math.cos(angle) * speed,
            velocityY: Math.sin(angle) * speed,
            size: Math.random() > 0.86 ? 2.4 : 1.25,
            phase: Math.random() * Math.PI * 2,
            accent: Math.random() > 0.76,
          }
        }
      )
      draw(performance.now(), false)
    }

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active =
        pointer.x >= 0 &&
        pointer.x <= rect.width &&
        pointer.y >= 0 &&
        pointer.y <= rect.height
    }

    const onBlur = () => {
      pointer.active = false
    }

    const observer = new ResizeObserver(() => {
      resize()
      resume()
    })
    observer.observe(canvas)
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('blur', onBlur)
    document.addEventListener('visibilitychange', resume)
    reduce.addEventListener('change', resume)
    resize()
    resume()

    return () => {
      stop()
      observer.disconnect()
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('visibilitychange', resume)
      reduce.removeEventListener('change', resume)
    }
  }, [])

  return <canvas ref={canvasRef} className='pico-auth-mesh' aria-hidden />
}
