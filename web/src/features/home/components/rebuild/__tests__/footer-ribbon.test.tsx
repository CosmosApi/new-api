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
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { PublicFusionFooter } from '@/components/layout/components/public-fusion-footer'

import { RebuildFusionHome } from '../../fusion/rebuild-home'
import { FooterRibbon } from '../footer-ribbon'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

async function renderPage(
  component: typeof PublicFusionFooter | typeof RebuildFusionHome
) {
  const router = createRouter({
    routeTree: createRootRoute({ component }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(<RouterProvider router={router} />)
  return screen.findByRole('contentinfo')
}

it('places the decorative wordmark between home navigation and copyright', async () => {
  const footer = await renderPage(RebuildFusionHome)
  const links = within(footer).getByRole('navigation', { name: 'Quick links' })
  const mark = within(footer).getByText('Pico')
  const copyright = within(footer).getByText(/^© .*Pico Router$/)
  expect(mark).toAppearAfter(links)
  expect(mark).toAppearBefore(copyright)
  expect(
    mark.closest('[aria-hidden="true"]')?.querySelector('svg path')
  ).toHaveAttribute('d')
})

it('keeps the shared footer compact when no homepage artwork is supplied', async () => {
  const footer = await renderPage(PublicFusionFooter)
  expect(within(footer).queryByText('Pico')).not.toBeInTheDocument()
  expect(within(footer).getByText(/^© .*Pico Router$/)).toBeVisible()
})

it('starts without hover when visible, loops in six seconds and pauses offscreen', () => {
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
  vi.stubGlobal('matchMedia', () => motion)
  let show: (visible: boolean) => void = vi.fn()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(
        callback: (entries: Array<{ isIntersecting: boolean }>) => void
      ) {
        show = (isIntersecting) => callback([{ isIntersecting }])
      }
      observe() {}
      disconnect() {}
    }
  )
  let nextFrame: FrameRequestCallback | undefined
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    nextFrame = callback
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {
    nextFrame = undefined
  })
  const { container } = render(<FooterRibbon />)
  const path = container.querySelector('path')
  const initial = path?.getAttribute('d')
  expect(nextFrame).toBeUndefined()
  show(true)
  nextFrame?.(0)
  nextFrame?.(1500)
  expect(path?.getAttribute('d')).not.toBe(initial)
  nextFrame?.(6000)
  expect(path?.getAttribute('d')).toBe(initial)
  show(false)
  expect(nextFrame).toBeUndefined()
})

it('keeps the illustration still and adjusts the strand density at narrow widths', () => {
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  let resize: (width: number) => void = vi.fn()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(
        callback: (entries: Array<{ contentRect: { width: number } }>) => void
      ) {
        resize = (width) => callback([{ contentRect: { width } }])
      }
      observe() {}
      disconnect() {}
    }
  )
  const { container } = render(<FooterRibbon />)
  const path = container.querySelector('path')
  for (const [width, strands] of [
    [110, 21],
    [180, 27],
    [320, 33],
  ]) {
    resize(width)
    expect(path?.getAttribute('d')?.match(/M/g)).toHaveLength(strands)
  }
  expect(frames).not.toHaveBeenCalled()
})
