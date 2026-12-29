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
import { readFileSync } from 'node:fs'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { STATUS_QUERY_KEY } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'

import { PublicHeader } from '../public-header'

vi.mock('@/hooks/use-notifications', () => ({
  useNotifications: () => ({
    popoverOpen: false,
    setPopoverOpen: () => undefined,
    unreadCount: 0,
    activeTab: 'notice',
    setActiveTab: () => undefined,
    notice: '',
    announcements: [],
    loading: false,
  }),
}))

vi.mock('@/hooks/use-system-config', () => ({
  useSystemConfig: () => ({
    systemName: 'PicoAPI',
    logo: '/logo.png',
    loading: false,
    logoLoaded: true,
    footerHtml: '',
  }),
}))

let client: QueryClient | undefined

afterEach(() => {
  client?.clear()
  vi.unstubAllGlobals()
  useAuthStore.getState().auth.reset('idle')
})

async function renderHeader(appearance: 'default' | 'fusion') {
  client = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  client.setQueryData(STATUS_QUERY_KEY, {})
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <PublicHeader appearance={appearance} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

it('links directly to sign-in and exposes one set of public controls', async () => {
  await renderHeader('fusion')

  expect(
    await screen.findByRole('link', { name: 'Pico Router' })
  ).toHaveAttribute('href', '/')
  expect(screen.getByRole('img', { name: 'Pico Router' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
    'href',
    '/sign-in'
  )
  expect(screen.queryByRole('link', { name: 'Get Started' })).toBeNull()
  expect(screen.getByRole('button', { name: /Change language/ })).toBeVisible()
  expect(
    screen.getByRole('button', { name: /Switch to .* theme/ })
  ).toBeVisible()
})

it('links to the dashboard from the signed-in header and compact menu', async () => {
  useAuthStore.getState().auth.setUser({ id: 1, username: 'preview', role: 1 })
  await renderHeader('fusion')
  expect(
    await screen.findByRole('link', { name: 'Dashboard' })
  ).toHaveAttribute('href', '/dashboard')
  expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull()
  const trigger = screen.getByRole('button', { name: 'Toggle navigation menu' })
  fireEvent.click(trigger)
  const menu = document.querySelector<HTMLElement>('#pico-mobile-navigation')
  if (!menu) throw new Error('Missing compact menu')
  expect(within(menu).getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
    'href',
    '/dashboard'
  )
})

it.each([
  { signedIn: false, name: 'Sign in' },
  { signedIn: true, name: 'Dashboard' },
])(
  'plays the $name ripple from the pointer unless reduced motion is requested',
  async ({ signedIn, name }) => {
    if (signedIn) {
      useAuthStore
        .getState()
        .auth.setUser({ id: 1, username: 'preview', role: 1 })
    }
    const matchMedia = window.matchMedia.bind(window)
    let reduce = false
    vi.stubGlobal('matchMedia', (query: string) => {
      const media = matchMedia(query)
      if (query === '(prefers-reduced-motion: reduce)') {
        return { ...media, matches: reduce }
      }
      return media
    })
    await renderHeader('fusion')
    const action = await screen.findByRole('link', { name })
    const ripple = action.querySelector<HTMLElement>('.pico-action-ripple')
    if (!ripple) throw new Error('Missing ripple')
    const animate = vi.fn()
    Object.assign(ripple, { animate, getAnimations: () => [] })
    fireEvent.pointerOver(action, { clientX: 9, clientY: 15 })
    expect(ripple.style.left).toBe('9px')
    expect(ripple.style.top).toBe('15px')
    expect(animate).toHaveBeenCalledOnce()
    reduce = true
    fireEvent.pointerOver(action, { clientX: 12, clientY: 6 })
    expect(animate).toHaveBeenCalledOnce()
  }
)

it('closes the compact menu at both layout breakpoints', async () => {
  const matchMedia = window.matchMedia.bind(window)
  const changes = new Map<string, EventTarget>()
  vi.stubGlobal('matchMedia', (query: string) => {
    const target = new EventTarget()
    changes.set(query, target)
    return {
      ...matchMedia(query),
      addEventListener: target.addEventListener.bind(target),
      removeEventListener: target.removeEventListener.bind(target),
    }
  })
  await renderHeader('fusion')
  const trigger = await screen.findByRole('button', {
    name: 'Toggle navigation menu',
  })
  for (const query of ['(max-width: 400px)', '(min-width: 600px)']) {
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    act(() => {
      changes.get(query)?.dispatchEvent(new Event('change'))
    })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  }
})

it('keeps the current page marked in the compact menu and returns focus on Escape', async () => {
  await renderHeader('fusion')
  const trigger = await screen.findByRole('button', {
    name: 'Toggle navigation menu',
  })
  const menu = document.querySelector<HTMLElement>('#pico-mobile-navigation')
  if (!menu) throw new Error('Missing compact menu')
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  fireEvent.click(trigger)
  expect(trigger).toHaveAttribute('aria-expanded', 'true')
  const home = within(menu).getByRole('link', { name: 'Home' })
  expect(home).toHaveAttribute('aria-current', 'page')
  expect(within(menu).getByRole('link', { name: 'Sign in' })).toHaveAttribute(
    'href',
    '/sign-in'
  )
  home.focus()
  fireEvent.keyDown(home, { key: 'Escape' })
  expect(menu).toHaveAttribute('aria-hidden', 'true')
  expect(trigger).toHaveFocus()
})

it('closes the compact menu when pressing outside the header', async () => {
  await renderHeader('fusion')
  const trigger = await screen.findByRole('button', {
    name: 'Toggle navigation menu',
  })
  fireEvent.click(trigger)
  fireEvent.pointerDown(document.body)
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
})

it('keeps the default public header free of the fusion Get Started action', async () => {
  await renderHeader('default')

  await screen.findByRole('button', { name: 'Sign in' })
  expect(
    screen.queryByRole('link', { name: 'Get Started' })
  ).not.toBeInTheDocument()
})

describe('fusion navigation layout', () => {
  const styles = document.createElement('style')
  styles.textContent =
    readFileSync('src/styles/pico-fusion-home.css', 'utf8') +
    readFileSync('src/styles/pico-rebuild-home.css', 'utf8') +
    readFileSync('src/styles/pico-public-header.css', 'utf8')
  const root = document.documentElement
  let wasDark: boolean

  beforeEach(() => {
    wasDark = root.classList.contains('dark')
    root.classList.remove('dark')
    document.head.append(styles)
  })

  afterEach(() => {
    root.classList.toggle('dark', wasDark)
    styles.remove()
  })

  it('keeps the public links centered between the wordmark and the login action', async () => {
    await renderHeader('fusion')
    const nav = await screen.findByRole('navigation')
    expect(nav).toHaveStyle({
      display: 'grid',
      gridTemplateColumns: '1fr auto 1fr',
    })
    expect(screen.getByRole('img', { name: 'Pico Router' })).toHaveStyle({
      maxWidth: '100%',
    })
    const login = screen.getByRole('link', { name: 'Sign in' })
    expect(login).toHaveStyle({
      color: '#fff4da',
      backgroundColor: '#b24e2b',
      overflow: 'hidden',
    })
  })

  it('gives the profile and language controls equal space after sign-in', async () => {
    useAuthStore
      .getState()
      .auth.setUser({ id: 1, username: 'preview', role: 1 })
    await renderHeader('fusion')
    const language = await screen.findByRole('button', {
      name: /Change language/,
    })
    const profile = screen.getByRole('button', { name: 'P' })
    const slot = getComputedStyle(language)
    expect(slot.width).not.toBe('')
    expect(profile).toHaveStyle({ width: slot.width, height: slot.height })
  })

  it('keeps the dashboard action in the same compact cream-on-orange pill as sign-in', async () => {
    useAuthStore
      .getState()
      .auth.setUser({ id: 1, username: 'preview', role: 1 })
    await renderHeader('fusion')
    const action = await screen.findByRole('link', { name: 'Dashboard' })
    expect(action).toHaveStyle({
      color: '#fff4da',
      backgroundColor: '#b24e2b',
      borderRadius: '999px',
      minHeight: '34px',
      overflow: 'hidden',
    })
  })

  it('switches the public bar and the compact menu to the dark paper palette', async () => {
    await renderHeader('fusion')
    const nav = await screen.findByRole('navigation')
    const menu = document.querySelector('#pico-mobile-navigation')
    if (!menu) throw new Error('Missing compact menu')
    expect(getComputedStyle(nav).getPropertyValue('--pico-nav-bg')).toBe(
      '#edebe6eb'
    )
    root.classList.add('dark')
    expect(getComputedStyle(nav).getPropertyValue('--pico-nav-bg')).toBe(
      '#201f1ef2'
    )
    expect(getComputedStyle(menu).getPropertyValue('--paper')).toBe('#201f1e')
    expect(screen.getByRole('img', { name: 'Pico Router' })).toHaveStyle({
      color: '#f5f1e9',
    })
  })
})
