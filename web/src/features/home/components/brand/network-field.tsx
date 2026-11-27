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

const GRID_SPACING = 140 // 网格间距（px）
const NODE_RADIUS = 1.2 // 交叉点光点半径
const NODE_ALPHA = 0.25 // 节点基础透明度
const FLOW_PARTICLE_COUNT = 12 // 数据流粒子数量
const FLOW_SPEED = 0.4 // 流动速度
const RIPPLE_DURATION = 1200 // 涟漪持续时间（ms）
const RIPPLE_MAX_RADIUS = 180 // 涟漪最大半径
const CURSOR_GLOW_RADIUS = 150 // 光标辉光半径

interface Palette {
  gridLine: string
  gridNode: string
  flowTrail: string
  ripple: string
  cursorGlow: string
}

const LIGHT: Palette = {
  gridLine: 'rgba(232, 223, 208, 0.4)', // 奶油调网格线
  gridNode: 'rgba(232, 110, 48, 0.25)', // 橙色节点
  flowTrail: 'rgba(232, 110, 48, 0.6)', // 橙色轨迹
  ripple: 'rgba(232, 110, 48, 0.15)', // 橙色涟漪
  cursorGlow: 'rgba(232, 110, 48, 0.08)', // 橙色辉光
}

const DARK: Palette = {
  gridLine: 'rgba(42, 48, 72, 0.5)', // 深蓝灰网格线
  gridNode: 'rgba(255, 154, 92, 0.35)', // 亮橙节点
  flowTrail: 'rgba(255, 154, 92, 0.7)', // 亮橙轨迹
  ripple: 'rgba(255, 154, 92, 0.2)', // 亮橙涟漪
  cursorGlow: 'rgba(255, 154, 92, 0.12)', // 亮橙辉光
}

interface Ripple {
  x: number
  y: number
  startTime: number
}

interface FlowParticle {
  progress: number
  speed: number
  x0: number
  y0: number
  cx: number
  cy: number
  x1: number
  y1: number
}

interface NetworkFieldProps {
  className?: string
}

/**
 * 网格背景 + 数据流粒子 + 交互涟漪，替代密集点阵。
 * 稀疏网格、流动粒子、点击涟漪、光标辉光，适配浅色/深色主题。
 */
export function NetworkField(props: NetworkFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !ctx) return

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let visible = false

    const ripples: Ripple[] = []
    const flowParticles: FlowParticle[] = []
    let cursorX = -1000
    let cursorY = -1000
    let cursorVisible = false

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      initFlowParticles()
    }

    // Generate subtle curved signal paths across the hero field.
    const initFlowParticles = () => {
      flowParticles.length = 0
      const count = FLOW_PARTICLE_COUNT
      for (let i = 0; i < count; i++) {
        const x0 = Math.random() * width
        const y0 = Math.random() < 0.5 ? 0 : height
        const x1 = Math.random() * width
        const y1 = y0 === 0 ? height : 0
        const cx = (x0 + x1) / 2 + (Math.random() - 0.5) * width * 0.35
        const cy = height / 2 + (Math.random() - 0.5) * height * 0.25
        flowParticles.push({
          progress: Math.random(),
          speed: (FLOW_SPEED * (0.65 + Math.random() * 0.45)) / 1000,
          x0,
          y0,
          cx,
          cy,
          x1,
          y1,
        })
      }
    }

    // 贝塞尔曲线上的点（t ∈ [0,1]）
    const quadraticPoint = (
      t: number,
      x0: number,
      y0: number,
      cx: number,
      cy: number,
      x1: number,
      y1: number
    ) => {
      const mt = 1 - t
      return {
        x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
        y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
      }
    }

    const draw = (now: number) => {
      const pal = document.documentElement.classList.contains('dark') ? DARK : LIGHT
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // 1. 绘制稀疏网格线
      ctx.strokeStyle = pal.gridLine
      ctx.lineWidth = 0.5
      ctx.beginPath()
      for (let x = GRID_SPACING; x < width; x += GRID_SPACING) {
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
      }
      for (let y = GRID_SPACING; y < height; y += GRID_SPACING) {
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
      }
      ctx.stroke()

      // 2. 绘制网格交叉点光点
      ctx.fillStyle = pal.gridNode
      for (let x = GRID_SPACING; x < width; x += GRID_SPACING) {
        for (let y = GRID_SPACING; y < height; y += GRID_SPACING) {
          const distToCursor = Math.sqrt((x - cursorX) ** 2 + (y - cursorY) ** 2)
          const boost = cursorVisible && distToCursor < CURSOR_GLOW_RADIUS
            ? 1 + (1 - distToCursor / CURSOR_GLOW_RADIUS) * 0.8
            : 1
          ctx.globalAlpha = NODE_ALPHA * boost
          ctx.beginPath()
          ctx.arc(x, y, NODE_RADIUS, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1

      // 3. 光标辉光（柔和径向渐变）
      if (cursorVisible && !reduced) {
        const grad = ctx.createRadialGradient(cursorX, cursorY, 0, cursorX, cursorY, CURSOR_GLOW_RADIUS)
        grad.addColorStop(0, pal.cursorGlow)
        grad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = grad
        ctx.fillRect(
          cursorX - CURSOR_GLOW_RADIUS,
          cursorY - CURSOR_GLOW_RADIUS,
          CURSOR_GLOW_RADIUS * 2,
          CURSOR_GLOW_RADIUS * 2
        )
      }

      // 4. Subtle data pulses travelling along quadratic arcs
      if (!reduced) {
        ctx.fillStyle = pal.flowTrail
        for (const p of flowParticles) {
          p.progress += p.speed
          if (p.progress > 1) p.progress = 0
          const pt = quadraticPoint(
            p.progress,
            p.x0,
            p.y0,
            p.cx,
            p.cy,
            p.x1,
            p.y1
          )
          ctx.globalAlpha = Math.sin(p.progress * Math.PI) * 0.45
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, 1.6, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1
      }

      // 5. 点击涟漪（同心圆扩散）
      if (ripples.length > 0) {
        ctx.strokeStyle = pal.ripple
        ctx.lineWidth = 1.5
        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i]
          const elapsed = now - r.startTime
          if (elapsed <= 0) continue
          if (elapsed > RIPPLE_DURATION) {
            ripples.splice(i, 1)
            continue
          }
          const progress = elapsed / RIPPLE_DURATION
          const radius = progress * RIPPLE_MAX_RADIUS
          ctx.globalAlpha = (1 - progress) * 0.6
          ctx.beginPath()
          ctx.arc(r.x, r.y, radius, 0, Math.PI * 2)
          ctx.stroke()
          // 第二圈涟漪（延迟启动）
          if (progress > 0.15) {
            const radius2 = (progress - 0.15) * RIPPLE_MAX_RADIUS
            ctx.globalAlpha = (1 - progress) * 0.4
            ctx.beginPath()
            ctx.arc(r.x, r.y, radius2, 0, Math.PI * 2)
            ctx.stroke()
          }
        }
        ctx.globalAlpha = 1
      }
    }

    const loop = (now: number) => {
      raf = 0
      if (!visible) return
      draw(now)
      raf = requestAnimationFrame(loop)
    }

    const start = () => {
      if (!raf && visible && !reduced) {
        raf = requestAnimationFrame(loop)
      }
    }

    const host = canvas.parentElement?.parentElement ?? canvas
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const rect = canvas.getBoundingClientRect()
      cursorX = e.clientX - rect.left
      cursorY = e.clientY - rect.top
      cursorVisible = true
    }
    const onLeave = () => {
      cursorVisible = false
    }
    const onClick = (e: PointerEvent) => {
      if (reduced) return
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      ripples.push({ x, y, startTime: performance.now() })
      if (ripples.length > 8) ripples.shift()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    io.observe(canvas)
    const onVisibility = () => {
      visible = document.visibilityState === 'visible'
      start()
    }
    document.addEventListener('visibilitychange', onVisibility)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('click', onClick)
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
