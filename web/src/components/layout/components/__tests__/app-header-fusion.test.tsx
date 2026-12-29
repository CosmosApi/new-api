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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { SidebarProvider } from '@/components/ui/sidebar'
import { SearchProvider } from '@/context/search-provider'
import { ROLE } from '@/lib/roles'
import { STATUS_QUERY_KEY } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'

import { AppHeader } from '../app-header'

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
const originalAuth = useAuthStore.getState().auth

afterEach(() => {
  client?.clear()
  useAuthStore.setState({ auth: originalAuth })
})

async function renderConsole(pathname = '/dashboard/overview') {
  useAuthStore.setState({
    auth: {
      ...originalAuth,
      user: { id: 1, username: 'root', role: ROLE.SUPER_ADMIN },
    },
  })
  client = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  client.setQueryData(STATUS_QUERY_KEY, {})
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <SearchProvider>
          <SidebarProvider>
            <AppHeader />
          </SidebarProvider>
        </SearchProvider>
      ),
    }),
    history: createMemoryHistory({
      initialEntries: [pathname],
    }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )

  await screen.findByRole('link', { name: 'Pico Router' })
}

it('uses the fusion Pico Router menu on the console header', async () => {
  await renderConsole()
  expect(
    await screen.findByRole('link', { name: 'Pico Router' })
  ).toHaveAttribute('href', '/')
  expect(
    document.querySelector('.pico-console-header.pico-fusion-header')
  ).toBeTruthy()
  expect(screen.getByRole('img', { name: 'Pico Router' })).toBeVisible()
  expect(document.querySelector('.pico-fusion-nav-center')).toBeTruthy()
  expect(
    screen.getAllByRole('link', { name: 'Console' }).every((link) => {
      return link.getAttribute('href') === '/dashboard'
    })
  ).toBe(true)
  expect(screen.queryByText('PicoAPI')).not.toBeInTheDocument()
})

it('keeps the ribbon on Console in nested pages and shows one set of tools', async () => {
  await renderConsole('/keys')
  expect(screen.getByRole('link', { name: 'Console' })).toHaveAttribute(
    'aria-current',
    'page'
  )
  expect(document.querySelectorAll('.pico-nav-ribbon')).toHaveLength(1)
  expect(screen.getByRole('link', { name: 'Models' })).toHaveAttribute(
    'href',
    '/pricing'
  )
  expect(screen.getByRole('button', { name: 'Search' })).toBeVisible()
  expect(
    screen.getByRole('button', { name: /Switch to .* theme/ })
  ).toBeVisible()
  expect(screen.getByRole('button', { name: /Change language/ })).toBeVisible()
  expect(screen.getByRole('button', { name: 'R' })).toBeVisible()
  expect(screen.queryByRole('link', { name: 'Dashboard' })).toBeNull()
})

it('keeps the workspace sidebar separate from the collapsible site navigation', async () => {
  await renderConsole()
  const menu = screen.getByRole('button', { name: 'Toggle navigation menu' })
  expect(screen.getByRole('button', { name: 'Toggle Sidebar' })).toBeVisible()
  fireEvent.click(menu)
  const panel = document.querySelector<HTMLElement>('#pico-mobile-navigation')
  if (!panel) throw new Error('Missing compact menu')
  expect(within(panel).getByRole('link', { name: 'Console' })).toHaveAttribute(
    'aria-current',
    'page'
  )
  fireEvent.keyDown(panel, { key: 'Escape' })
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  expect(menu).toHaveFocus()
})
