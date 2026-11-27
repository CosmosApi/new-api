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
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { getLobeIcon } from '@/lib/lobe-icon'
import { cn } from '@/lib/utils'

import { useBrandName } from '../../hooks'
import { PicoMark } from './primitives'

const APPS = [
  { icon: 'ClaudeCode', name: 'Claude Code' },
  { icon: 'Cursor', name: 'Cursor' },
  { icon: 'CherryStudio', name: 'Cherry Studio' },
  { icon: 'Dify', name: 'Dify' },
] as const

const MODELS = [
  { icon: 'OpenAI', name: 'GPT' },
  { icon: 'Claude', name: 'Claude' },
  { icon: 'Gemini', name: 'Gemini' },
  { icon: 'DeepSeek', name: 'DeepSeek' },
  { icon: 'Qwen', name: 'Qwen' },
  { icon: 'ChatGLM', name: 'GLM' },
  { icon: 'Kimi', name: 'Kimi' },
] as const

const AUTOPLAY_MS = 2800
// Orbit size of each model as a share of the outermost orbit.
// Inner orbit clears the star and astrolabe dial cleanly.
const ORBITS = [0.54, 0.62, 0.7, 0.78, 0.86, 0.93, 1]
// Vertical squash of the orbits: perspective tilt toward the viewer.
const ORBIT_TILT = 0.52
const STAR_SIZE = 136
// Angular speed of the outer orbit in rad/s; inner orbits follow Kepler-like speed.
const BASE_SPEED = 0.21
// Dual-layer tapering comet wake (outer soft wake + bright inner head).
const TRAIL_OUTER_DEG = 42
const TRAIL_INNER_DEG = 16
// Engraved astrolabe degree ticks around the central star.
const ASTROLABE_TICKS = Array.from({ length: 24 }, (_, i) => i * 15)
// Subtle deterministic background starlight coordinates (normalized 0..1).
const STAGE_STARS = [
  { x: 0.3, y: 0.14, r: 1.1, delay: '0s' },
  { x: 0.44, y: 0.09, r: 1.4, delay: '0.8s' },
  { x: 0.73, y: 0.12, r: 1.2, delay: '1.5s' },
  { x: 0.88, y: 0.2, r: 1.5, delay: '0.4s' },
  { x: 0.93, y: 0.44, r: 1.1, delay: '2.1s' },
  { x: 0.89, y: 0.76, r: 1.4, delay: '1.1s' },
  { x: 0.76, y: 0.89, r: 1.2, delay: '1.8s' },
  { x: 0.48, y: 0.91, r: 1.1, delay: '0.6s' },
  { x: 0.34, y: 0.84, r: 1.3, delay: '2.4s' },
  { x: 0.26, y: 0.28, r: 1.0, delay: '1.3s' },
  { x: 0.62, y: 0.17, r: 1.0, delay: '2.7s' },
  { x: 0.81, y: 0.34, r: 1.2, delay: '0.2s' },
] as const

function rowPosition(i: number, n: number): number {
  return ((i + 0.5) / n) * 100
}

function orbitGeometry(w: number, h: number) {
  const cx = w * 0.61
  const cy = h * 0.5
  const rx = Math.max(124, Math.min(w * 0.35 - 22, w * 0.39 - 68))
  return { cx, cy, rx, ry: rx * ORBIT_TILT }
}

/** Evaluate cubic bezier at parameter t in [0, 1]. */
function cubicBezier(
  t: number,
  p0: number,
  p1: number,
  p2: number,
  p3: number
): number {
  const u = 1 - t
  return (
    u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3
  )
}

interface ModelChipProps {
  model: (typeof MODELS)[number]
  active: boolean
  onPick: () => void
  className?: string
}

function ModelChip(props: ModelChipProps) {
  return (
    <Button
      type='button'
      variant='outline'
      aria-pressed={props.active}
      onClick={props.onPick}
      className={cn(
        'pico-planet-chip h-9 gap-2 rounded-full px-3 text-[13px] font-medium transition-[box-shadow,border-color,background-color,color] duration-300',
        props.className
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex size-4 items-center justify-center transition-transform duration-300',
          props.active && 'scale-110'
        )}
      >
        {getLobeIcon(props.model.icon, 16)}
      </span>
      <span>{props.model.name}</span>
      {props.active && (
        <span
          aria-hidden
          className='bg-primary ml-0.5 size-1.5 rounded-full shadow-[0_0_8px_var(--primary)]'
        />
      )}
    </Button>
  )
}

/**
 * Routing diagram drawn as a dual-theme astronomical orrery / orbital system:
 * apps stream request photons into the central PicoAPI astrolabe core, models
 * orbit on tilted 3D tracks with tapering comet wakes, and a dual-layer energy
 * beam tracks the active routed planet.
 */
export function PicoRouter() {
  const { t } = useTranslation()
  const brandName = useBrandName()
  const reduceMotion = useReducedMotion()
  const svgIds = useId()
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [picked, setPicked] = useState(false)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const stageRef = useRef<HTMLDivElement>(null)
  const planetRefs = useRef<(HTMLLIElement | null)[]>([])
  const outerTrailRefs = useRef<(SVGEllipseElement | null)[]>([])
  const innerTrailRefs = useRef<(SVGEllipseElement | null)[]>([])
  const ingressDotRefs = useRef<(SVGCircleElement | null)[]>([])
  const beamGlowRef = useRef<SVGLineElement>(null)
  const beamCoreRef = useRef<SVGLineElement>(null)
  const beamGradRef = useRef<SVGLinearGradientElement>(null)
  const beamDotLeadRef = useRef<SVGCircleElement>(null)
  const beamDotTailRef = useRef<SVGCircleElement>(null)
  const targetHaloRef = useRef<SVGGElement>(null)
  const shockwaveRef = useRef<SVGCircleElement>(null)
  const shockStartRef = useRef<number>(0)
  const activeRef = useRef(active)
  const pausedRef = useRef(paused)
  // Spread the planets out evenly around the tilted plane.
  const anglesRef = useRef(MODELS.map((_, i) => i * 2.35 + 0.55))

  useEffect(() => {
    activeRef.current = active
    shockStartRef.current = performance.now()
  }, [active])

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    if (reduceMotion || paused || picked) {
      return
    }
    const timer = window.setInterval(() => {
      setActive((i) => (i + 1) % MODELS.length)
    }, AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [reduceMotion, paused, picked])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ w: width, h: height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const geo = orbitGeometry(size.w, size.h)

  // Move planets, comet wakes, ingress photons, energy beam, and lock halo at 60fps outside React.
  useLayoutEffect(() => {
    if (size.w === 0) return
    const { cx, cy, rx, ry } = orbitGeometry(size.w, size.h)
    const ingressX0 = size.w * 0.2
    const ingressX1 = cx - STAR_SIZE / 2 - 12
    const ingressMid = (ingressX0 + ingressX1) / 2

    const place = (now: number) => {
      const angles = anglesRef.current
      for (let i = 0; i < MODELS.length; i++) {
        const el = planetRefs.current[i]
        if (!el) continue
        const f = ORBITS[i]
        const px = cx + Math.cos(angles[i]) * rx * f
        const py = cy + Math.sin(angles[i]) * ry * f
        // sin > 0 is the near half of the orbit (in front of the central star).
        const near = (Math.sin(angles[i]) + 1) / 2
        const isCurrent = i === activeRef.current
        const scale = (isCurrent ? 0.94 : 0.85) + near * 0.16
        el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`
        let zIndex = '10'
        if (isCurrent) {
          zIndex = '35'
        } else if (near > 0.5) {
          zIndex = '30'
        }
        el.style.zIndex = zIndex
        el.style.opacity = String(
          isCurrent ? 1 : Number((0.68 + near * 0.32).toFixed(3))
        )

        const deg = (angles[i] * 180) / Math.PI
        const outerTrail = outerTrailRefs.current[i]
        if (outerTrail) {
          outerTrail.setAttribute(
            'stroke-dashoffset',
            String(TRAIL_OUTER_DEG - deg)
          )
        }
        const innerTrail = innerTrailRefs.current[i]
        if (innerTrail) {
          innerTrail.setAttribute(
            'stroke-dashoffset',
            String(TRAIL_INNER_DEG - deg)
          )
        }

        if (isCurrent) {
          beamGlowRef.current?.setAttribute('x2', String(px))
          beamGlowRef.current?.setAttribute('y2', String(py))
          beamCoreRef.current?.setAttribute('x2', String(px))
          beamCoreRef.current?.setAttribute('y2', String(py))
          beamGradRef.current?.setAttribute('x2', String(px))
          beamGradRef.current?.setAttribute('y2', String(py))

          const dist = Math.hypot(px - cx, py - cy) || 1
          const start = Math.min(0.45, (STAR_SIZE * 0.5) / dist)

          const leadDot = beamDotLeadRef.current
          if (leadDot) {
            const k = ((now % 1350) / 1350) ** 0.85
            const p = start + (1 - start) * k
            leadDot.setAttribute('cx', String(cx + (px - cx) * p))
            leadDot.setAttribute('cy', String(cy + (py - cy) * p))
            leadDot.setAttribute('opacity', String(Math.sin(k * Math.PI)))
          }

          const tailDot = beamDotTailRef.current
          if (tailDot) {
            const k = (((now + 675) % 1350) / 1350) ** 0.85
            const p = start + (1 - start) * k
            tailDot.setAttribute('cx', String(cx + (px - cx) * p))
            tailDot.setAttribute('cy', String(cy + (py - cy) * p))
            tailDot.setAttribute(
              'opacity',
              String(Math.sin(k * Math.PI) * 0.72)
            )
          }

          const halo = targetHaloRef.current
          if (halo) {
            halo.setAttribute('transform', `translate(${px} ${py})`)
          }

          const shock = shockwaveRef.current
          if (shock) {
            const age = (now - shockStartRef.current) / 760
            if (!reduceMotion && age >= 0 && age < 1) {
              const ease = 1 - (1 - age) ** 3
              shock.setAttribute('cx', String(px))
              shock.setAttribute('cy', String(py))
              shock.setAttribute('r', String(14 + ease * 42))
              shock.setAttribute('opacity', String((1 - age) * 0.65))
            } else {
              shock.setAttribute('opacity', '0')
            }
          }
        }
      }

      // Animate traveling request photons along the 4 app ingress curves.
      for (let i = 0; i < APPS.length; i++) {
        const dot = ingressDotRefs.current[i]
        if (!dot) continue
        if (reduceMotion) {
          dot.setAttribute('opacity', '0')
          continue
        }
        const y0 = (rowPosition(i, APPS.length) / 100) * size.h
        const phase = ((now + i * 520) % 2100) / 2100
        const bx = cubicBezier(
          phase,
          ingressX0,
          ingressMid,
          ingressMid,
          ingressX1
        )
        const by = cubicBezier(phase, y0, y0, cy, cy)
        dot.setAttribute('cx', String(bx))
        dot.setAttribute('cy', String(by))
        dot.setAttribute('opacity', String(Math.sin(phase * Math.PI) * 0.85))
      }
    }

    place(performance.now())
    if (reduceMotion) return

    let raf = 0
    let last = performance.now()
    let speed = 1
    let visible = true
    const loop = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      speed += ((pausedRef.current ? 0.22 : 1) - speed) * 0.055
      const angles = anglesRef.current
      for (let i = 0; i < MODELS.length; i++) {
        angles[i] += dt * BASE_SPEED * Math.pow(ORBITS[i], -0.82) * speed
      }
      place(now)
      if (visible) raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    })
    if (stageRef.current) io.observe(stageRef.current)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [size, reduceMotion])

  const model = MODELS[active]
  const pick = (i: number) => {
    setActive(i)
    setPicked(true)
  }

  const beamGradientId = `${svgIds}-beam-grad`
  const beamGlowId = `${svgIds}-beam-glow`

  const routingText = (
    <AnimatePresence mode='wait' initial={false}>
      <motion.p
        key={model.name}
        className='text-muted-foreground mt-1 flex items-center justify-center gap-1 text-[11px] leading-tight'
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2 }}
      >
        <span
          aria-hidden
          className='bg-primary inline-block size-1.5 shrink-0 rounded-full'
        />
        <span>{t('Routing to {{model}}', { model: model.name })}</span>
      </motion.p>
    </AnimatePresence>
  )

  return (
    <div className='mx-auto w-full max-w-5xl'>
      {/* Desktop: Seamless Dual-theme Astronomical Orrery / Orbital Stage */}
      <div
        ref={stageRef}
        className='pico-orrery-stage relative hidden h-[470px] lg:block'
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        {size.w > 0 && (
          <>
            <svg
              aria-hidden
              width={size.w}
              height={size.h}
              className='pointer-events-none absolute inset-0'
            >
              <defs>
                <linearGradient
                  id={beamGradientId}
                  ref={beamGradRef}
                  gradientUnits='userSpaceOnUse'
                  x1={geo.cx}
                  y1={geo.cy}
                  x2={geo.cx}
                  y2={geo.cy}
                >
                  <stop
                    offset='0%'
                    stopColor='var(--primary)'
                    stopOpacity='0.22'
                  />
                  <stop
                    offset='45%'
                    stopColor='var(--primary)'
                    stopOpacity='0.95'
                  />
                  <stop
                    offset='100%'
                    stopColor='var(--pico-cyan)'
                    stopOpacity='0.95'
                  />
                </linearGradient>
                <filter
                  id={beamGlowId}
                  x='-40%'
                  y='-40%'
                  width='180%'
                  height='180%'
                >
                  <feGaussianBlur stdDeviation='3.5' result='blur' />
                  <feMerge>
                    <feMergeNode in='blur' />
                    <feMergeNode in='SourceGraphic' />
                  </feMerge>
                </filter>
              </defs>

              {/* Sparse ambient celestial coordinates / starlight dust */}
              {STAGE_STARS.map((star) => (
                <circle
                  key={`${star.x}-${star.y}`}
                  cx={size.w * star.x}
                  cy={size.h * star.y}
                  r={star.r}
                  className='pico-orrery-star'
                  style={{ animationDelay: star.delay }}
                />
              ))}

              {/* Subtle celestial meridian crosshair centered on the star */}
              <line
                x1={geo.cx - geo.rx * 1.12}
                y1={geo.cy}
                x2={geo.cx + geo.rx * 1.12}
                y2={geo.cy}
                className='stroke-foreground/[0.06] dark:stroke-white/[0.07]'
                strokeWidth={1}
                strokeDasharray='2 6'
              />
              <line
                x1={geo.cx}
                y1={geo.cy - geo.ry * 1.2}
                x2={geo.cx}
                y2={geo.cy + geo.ry * 1.2}
                className='stroke-foreground/[0.06] dark:stroke-white/[0.07]'
                strokeWidth={1}
                strokeDasharray='2 6'
              />

              {/* Ingress streams from user apps to the central star */}
              {APPS.map((app, i) => {
                const y = (rowPosition(i, APPS.length) / 100) * size.h
                const x0 = size.w * 0.2
                const x1 = geo.cx - STAR_SIZE / 2 - 12
                const mid = (x0 + x1) / 2
                return (
                  <g key={app.name}>
                    <path
                      d={`M ${x0} ${y} C ${mid} ${y}, ${mid} ${geo.cy}, ${x1} ${geo.cy}`}
                      fill='none'
                      className='brand-flow stroke-primary/35 dark:stroke-primary/45'
                      strokeWidth={1.35}
                    />
                    <circle
                      ref={(el) => {
                        ingressDotRefs.current[i] = el
                      }}
                      r={2.4}
                      cx={x0}
                      cy={y}
                      opacity={0}
                      className='fill-primary'
                      filter={`url(#${beamGlowId})`}
                    />
                  </g>
                )
              })}

              {/* Elliptical planetary tracks */}
              {ORBITS.map((f, i) => {
                const isCurrent = i === active
                return (
                  <ellipse
                    key={MODELS[i].name}
                    cx={geo.cx}
                    cy={geo.cy}
                    rx={geo.rx * f}
                    ry={geo.ry * f}
                    fill='none'
                    strokeDasharray={isCurrent ? undefined : '2 6'}
                    strokeLinecap='round'
                    className={cn(
                      'transition-[stroke,opacity] duration-500',
                      isCurrent
                        ? 'stroke-primary/45 dark:stroke-primary/55'
                        : 'stroke-foreground/[0.13] dark:stroke-white/[0.11]'
                    )}
                    strokeWidth={isCurrent ? 1.35 : 1}
                  />
                )
              })}

              {/* Dual-layer tapering comet wakes behind every planet */}
              {ORBITS.map((f, i) => {
                const isCurrent = i === active
                return (
                  <g key={`trail-${MODELS[i].name}`}>
                    <ellipse
                      ref={(el) => {
                        outerTrailRefs.current[i] = el
                      }}
                      cx={geo.cx}
                      cy={geo.cy}
                      rx={geo.rx * f}
                      ry={geo.ry * f}
                      fill='none'
                      pathLength={360}
                      strokeDasharray={`${TRAIL_OUTER_DEG} ${360 - TRAIL_OUTER_DEG}`}
                      strokeLinecap='round'
                      className={
                        isCurrent
                          ? 'stroke-primary/45'
                          : 'stroke-foreground/15 dark:stroke-white/16'
                      }
                      strokeWidth={isCurrent ? 2.4 : 1.1}
                    />
                    <ellipse
                      ref={(el) => {
                        innerTrailRefs.current[i] = el
                      }}
                      cx={geo.cx}
                      cy={geo.cy}
                      rx={geo.rx * f}
                      ry={geo.ry * f}
                      fill='none'
                      pathLength={360}
                      strokeDasharray={`${TRAIL_INNER_DEG} ${360 - TRAIL_INNER_DEG}`}
                      strokeLinecap='round'
                      className={
                        isCurrent
                          ? 'stroke-primary'
                          : 'stroke-foreground/32 dark:stroke-white/34'
                      }
                      strokeWidth={isCurrent ? 2.1 : 1.2}
                      opacity={isCurrent ? 0.95 : 0.45}
                    />
                  </g>
                )
              })}

              {/* Dual-layer luminous routing beam */}
              <line
                ref={beamGlowRef}
                x1={geo.cx}
                y1={geo.cy}
                x2={geo.cx}
                y2={geo.cy}
                stroke={`url(#${beamGradientId})`}
                strokeWidth={5.5}
                strokeLinecap='round'
                opacity={0.28}
                filter={`url(#${beamGlowId})`}
              />
              <line
                ref={beamCoreRef}
                x1={geo.cx}
                y1={geo.cy}
                x2={geo.cx}
                y2={geo.cy}
                stroke={`url(#${beamGradientId})`}
                strokeWidth={1.75}
                strokeLinecap='round'
                className='brand-flow'
              />

              {/* Staggered request photons riding the active routing beam */}
              <circle
                ref={beamDotTailRef}
                r={2.5}
                cx={geo.cx}
                cy={geo.cy}
                opacity={0}
                className='fill-[var(--pico-cyan)]'
              />
              <circle
                ref={beamDotLeadRef}
                r={3.5}
                cx={geo.cx}
                cy={geo.cy}
                opacity={0}
                className='fill-primary'
                filter={`url(#${beamGlowId})`}
              />

              {/* Rotating target lock halo + expanding shockwave on active planet */}
              <g ref={targetHaloRef} transform={`translate(${geo.cx} ${geo.cy})`}>
                <circle
                  r={28}
                  fill='none'
                  strokeDasharray='5 5'
                  strokeWidth={1.1}
                  className='pico-orrery-spin stroke-primary/55'
                />
              </g>
              <circle
                ref={shockwaveRef}
                cx={geo.cx}
                cy={geo.cy}
                r={14}
                fill='none'
                strokeWidth={1.5}
                opacity={0}
                className='stroke-primary'
              />
            </svg>

            <p className='text-muted-foreground absolute top-0 left-0 w-[20%] pb-2 text-right font-mono text-[10px] tracking-[0.14em] uppercase'>
              {t('Your apps')}
            </p>
            <ul className='absolute inset-y-0 left-0 w-[20%]'>
              {APPS.map((app, i) => (
                <li
                  key={app.name}
                  className='pico-app-chip absolute right-0 flex -translate-y-1/2 items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-medium'
                  style={{ top: `${rowPosition(i, APPS.length)}%` }}
                >
                  <span aria-hidden className='flex size-4 items-center'>
                    {getLobeIcon(app.icon, 16)}
                  </span>
                  <span className='truncate'>{app.name}</span>
                </li>
              ))}
            </ul>

            {/* Central Star: Astrolabe Orbital Core */}
            <div
              className='absolute z-20 -translate-x-1/2 -translate-y-1/2'
              style={{
                left: geo.cx,
                top: geo.cy,
                width: STAR_SIZE,
                height: STAR_SIZE,
              }}
            >
              {/* Dual-theme corona bloom (subtle copper shimmer in light, rich amber+cyan plasma in dark) */}
              <span
                aria-hidden
                className='pico-star-corona pointer-events-none absolute -inset-16 rounded-full'
              />

              {/* Counter-rotating engraved astrolabe dial */}
              <svg
                aria-hidden
                viewBox='0 0 220 220'
                className='pico-orrery-spin-slow pointer-events-none absolute -inset-11 size-[calc(100%+5.5rem)]'
              >
                <circle
                  cx='110'
                  cy='110'
                  r='102'
                  fill='none'
                  strokeDasharray='2 7'
                  strokeWidth='1'
                  className='stroke-foreground/16 dark:stroke-white/16'
                />
                {ASTROLABE_TICKS.map((deg) => (
                  <line
                    key={deg}
                    x1='110'
                    y1='10'
                    x2='110'
                    y2={deg % 90 === 0 ? '19' : '15'}
                    strokeWidth={deg % 90 === 0 ? '1.3' : '0.9'}
                    className={
                      deg % 90 === 0
                        ? 'stroke-primary/65'
                        : 'stroke-foreground/22 dark:stroke-white/22'
                    }
                    transform={`rotate(${deg} 110 110)`}
                  />
                ))}
              </svg>

              {/* Inner orbital ring rotating in reverse */}
              <svg
                aria-hidden
                viewBox='0 0 180 180'
                className='pico-orrery-spin-reverse pointer-events-none absolute -inset-5 size-[calc(100%+2.5rem)]'
              >
                <circle
                  cx='90'
                  cy='90'
                  r='84'
                  fill='none'
                  strokeDasharray='18 14 4 14'
                  strokeLinecap='round'
                  strokeWidth='1.1'
                  className='stroke-primary/40 dark:stroke-primary/50'
                />
              </svg>

              {/* Expanding harmonic pulse ring */}
              <span
                aria-hidden
                className='brand-pulse border-primary/50 pointer-events-none absolute inset-0 rounded-full border'
              />

              {/* Star core sphere */}
              <div className='pico-star-core relative flex size-full flex-col items-center justify-center rounded-full px-3 text-center'>
                <PicoMark className='relative h-7' />
                <p className='relative mt-1.5 font-serif text-base leading-none font-medium'>
                  {brandName}
                </p>
                {routingText}
              </div>
            </div>

            <ul>
              {MODELS.map((m, i) => (
                <li
                  key={m.name}
                  ref={(el) => {
                    planetRefs.current[i] = el
                  }}
                  className='absolute top-0 left-0 will-change-transform'
                >
                  <ModelChip
                    model={m}
                    active={i === active}
                    onPick={() => pick(i)}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Mobile: seamless hub with tactile model planets */}
      <div className='flex flex-col items-center gap-6 lg:hidden'>
        <div className='relative w-56'>
          <span
            aria-hidden
            className='brand-pulse border-primary/50 absolute inset-0 rounded-2xl border'
          />
          <div className='pico-star-core relative rounded-2xl px-4 py-5 text-center'>
            <PicoMark className='mx-auto h-8' />
            <p className='mt-2 font-serif text-lg font-medium'>{brandName}</p>
            {routingText}
          </div>
        </div>
        <ul className='flex flex-wrap justify-center gap-2'>
          {MODELS.map((m, i) => (
            <li key={m.name}>
              <ModelChip
                model={m}
                active={i === active}
                onPick={() => pick(i)}
              />
            </li>
          ))}
        </ul>
      </div>

      <p className='text-muted-foreground mt-5 text-center text-xs'>
        {t('Pick a model: the route changes, your key stays the same.')}
      </p>
    </div>
  )
}
