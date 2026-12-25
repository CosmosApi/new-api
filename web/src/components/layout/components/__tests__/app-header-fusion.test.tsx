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
import { render, screen } from '@testing-library/react'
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

it('uses the fusion Pico Router menu on the console header', async () => {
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
      initialEntries: ['/dashboard/overview'],
    }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )

  expect(await screen.findByText('Router')).toBeInTheDocument()
  expect(
    document.querySelector('.pico-console-header.pico-fusion-header')
  ).toBeTruthy()
  expect(document.querySelector('.pico-fusion-wordmark svg')).toBeNull()
  expect(document.querySelector('.pico-fusion-wordmark')?.textContent).toBe(
    'Pico Router'
  )
  expect(document.querySelector('.pico-fusion-nav-center')).toBeTruthy()
  expect(
    screen.getAllByRole('link', { name: 'Console' }).every((link) => {
      return link.getAttribute('href') === '/dashboard'
    })
  ).toBe(true)
  expect(screen.queryByText('PicoAPI')).not.toBeInTheDocument()
})
