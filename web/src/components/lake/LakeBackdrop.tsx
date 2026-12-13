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

import dayImage from '@/assets/lake-day.webp'
import nightImage from '@/assets/lake-night.webp'

import { createLakeGlass } from './lake-glass'

import '@/styles/lake-overlays.css'

const HOME_PANES =
  '.lake-lens, .pico-nav-pages, .pico-nav-tools, .pico-nav-mobile'
const CONSOLE_PANES =
  '.console-lens, .console-pages, .console-tools, [data-slot="table-page"][data-has-toolbar] > :first-child, [data-slot="sidebar-inner"]'

export function LakeBackdrop(props: { dark: boolean; consoleView?: boolean }) {
  const imageRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { dark, consoleView } = props
  const src = dark ? nightImage : dayImage

  useEffect(() => {
    const canvas = canvasRef.current
    const image = imageRef.current
    const root = canvas?.closest<HTMLElement>(
      consoleView ? '.lake-console' : '.lake-page'
    )
    if (
      !canvas ||
      !image ||
      !root ||
      typeof WebGL2RenderingContext === 'undefined'
    ) {
      return
    }
    const reduced = matchMedia(
      '(prefers-reduced-transparency: reduce), (prefers-contrast: more)'
    )
    let renderer: ReturnType<typeof createLakeGlass> = null
    let frame = 0
    let x = -100
    let y = -100
    let visible = true
    let panes: HTMLElement[] = []
    let scrollport: HTMLElement | null = null
    const draw = () => {
      frame = 0
      if (!visible || !renderer || !image.naturalWidth) return
      renderer.draw(image, panes, x, y, scrollport)
      root.dataset.glass = 'on'
    }
    const invalidate = () => {
      if (renderer && visible && !frame) frame = requestAnimationFrame(draw)
    }
    const clear = () => {
      cancelAnimationFrame(frame)
      frame = 0
      delete root.dataset.glass
      renderer?.dispose()
      renderer = null
    }
    const prepare = () => {
      clear()
      if (reduced.matches || !image.complete || !image.naturalWidth) return
      renderer = createLakeGlass(canvas)
      renderer?.upload(image, dark)
      draw()
    }
    const lost = (event: Event) => {
      event.preventDefault()
      clear()
    }
    const move = (event: PointerEvent) => {
      x = event.clientX
      y = event.clientY
      invalidate()
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      invalidate()
    })
    visibility.observe(canvas)
    const sizes = new ResizeObserver(invalidate)
    // The dashboard mounts its metrics after loading usage data. Track only
    // the optical surfaces, including a sidebar that can collapse or unmount.
    const syncPanes = () => {
      const next = [
        ...root.querySelectorAll<HTMLElement>(
          consoleView ? CONSOLE_PANES : HOME_PANES
        ),
      ]
      const content = root.querySelector<HTMLElement>(
        '[data-slot="page-content"]'
      )
      if (
        scrollport === content &&
        next.length === panes.length &&
        next.every((el, index) => el === panes[index])
      ) {
        invalidate()
        return
      }
      panes = next
      scrollport = content
      sizes.disconnect()
      for (const element of [canvas, ...panes]) sizes.observe(element)
      if (scrollport) sizes.observe(scrollport)
      invalidate()
    }
    syncPanes()
    const changes = new MutationObserver(syncPanes)
    changes.observe(root, { childList: true, subtree: true })
    const motion = new MutationObserver(invalidate)
    const outlet = root.querySelector(
      '.pico-console-surface > div, .lake-market, .lake-reading'
    )
    if (outlet) {
      motion.observe(outlet, { attributes: true, attributeFilter: ['style'] })
    }
    image.addEventListener('load', prepare)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', prepare)
    reduced.addEventListener('change', prepare)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', invalidate, {
      passive: true,
      capture: true,
    })
    prepare()
    return () => {
      clear()
      changes.disconnect()
      motion.disconnect()
      visibility.disconnect()
      sizes.disconnect()
      reduced.removeEventListener('change', prepare)
      image.removeEventListener('load', prepare)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', prepare)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', invalidate, true)
    }
  }, [dark, consoleView])

  return (
    <>
      <img
        ref={imageRef}
        className='lake-painting'
        src={src}
        fetchPriority='high'
        alt=''
      />
      <canvas ref={canvasRef} className='lake-optics' aria-hidden />
    </>
  )
}
