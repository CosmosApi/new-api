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
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'

import { STATUS_QUERY_KEY } from '@/lib/status-query'

import { BrandHero } from '../brand-hero'

let client: QueryClient | undefined

afterEach(() => {
  client?.clear()
  localStorage.clear()
})

async function renderHero(isAuthenticated = false) {
  client = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  client.setQueryData(STATUS_QUERY_KEY, {})
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <BrandHero isAuthenticated={isAuthenticated} />,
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

it('uses the replica enterprise heading and Pico Router kicker', async () => {
  await renderHero()

  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'A unified intelligent scheduling platform for enterprise teams',
    })
  ).toBeInTheDocument()
  expect(screen.getByText('Pico Router')).toBeInTheDocument()
  expect(
    screen.queryByText('One address for the models you already use')
  ).not.toBeInTheDocument()
})

it('links signed-out visitors from Enter Console to sign-in', async () => {
  await renderHero()

  expect(
    await screen.findByRole('link', { name: 'Enter Console' })
  ).toHaveAttribute('href', '/sign-in')
})

it('links signed-in users from Enter Console to the dashboard', async () => {
  await renderHero(true)

  expect(
    await screen.findByRole('link', { name: 'Enter Console' })
  ).toHaveAttribute('href', '/dashboard')
})

it('keeps the replica caption, setup line and volume progress', async () => {
  const user = userEvent.setup()
  await renderHero()

  expect(
    await screen.findByRole('heading', { name: 'Pico Router origins' })
  ).toBeInTheDocument()
  expect(screen.getByText('01 / 08')).toBeInTheDocument()
  expect(
    screen.getByRole('link', { name: /Connect an enterprise line/ })
  ).toHaveAttribute('href', '#apply')

  for (let step = 0; step < 7; step += 1) {
    await user.click(screen.getByRole('button', { name: 'Next volume' }))
  }

  expect(
    screen.getByRole('heading', { name: 'Three-minute drop-in setup' })
  ).toBeInTheDocument()
  expect(
    screen.getByText('DROP-IN BASE URL / Seamless migration', {
      selector: '.shelf-meta',
    })
  ).toBeInTheDocument()
  expect(
    screen.getByText('One-line switch · works with existing SDKs', {
      selector: '.shelf-sub',
    })
  ).toBeInTheDocument()
  expect(screen.getByText('08 / 08')).toBeInTheDocument()
})
