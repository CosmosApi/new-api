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
import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { STATUS_QUERY_KEY } from '@/lib/status-query'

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

it('shows the Pico Router wordmark and Get Started action on the fusion homepage header', async () => {
  await renderHeader('fusion')

  expect(
    await screen.findByRole('link', { name: 'Pico Router' })
  ).toHaveAttribute('href', '/')
  expect(screen.getByRole('img', { name: 'Pico Router' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Get Started' })).toHaveAttribute(
    'href',
    '/sign-in'
  )
  expect(
    screen.queryByRole('button', { name: 'Sign in' })
  ).not.toBeInTheDocument()
  expect(
    screen.queryByRole('link', { name: 'Sign in' })
  ).not.toBeInTheDocument()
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
    readFileSync('src/styles/pico-rebuild-home.css', 'utf8')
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

  it('reserves space for the scalable wordmark inside the compact brand container', async () => {
    await renderHeader('fusion')
    const nav = await screen.findByRole('navigation')
    expect(nav.querySelector('.pico-fusion-nav-brand')).toHaveStyle({
      flexGrow: '1',
    })
    expect(screen.getByRole('img', { name: 'Pico Router' })).toHaveStyle({
      width: '132px',
      maxWidth: '100%',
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
