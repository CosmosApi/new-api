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
import { afterEach, beforeEach, expect, it } from 'vitest'

import { STATUS_QUERY_KEY } from '@/lib/status-query'

import { FusionHome } from '../fusion-home'

let client: QueryClient | undefined

beforeEach(() => {
  HTMLCanvasElement.prototype.getContext = () => null
})

afterEach(() => {
  client?.clear()
})

async function renderHome() {
  client = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  client.setQueryData(STATUS_QUERY_KEY, {})
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <FusionHome />,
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

it('renders the fused homepage sections in the rebuild order', async () => {
  await renderHome()

  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'A unified intelligent scheduling platform for enterprise teams',
    })
  ).toBeInTheDocument()
  expect(document.querySelector('#architecture')).toBeTruthy()
  expect(document.querySelector('#pool')).toBeTruthy()
  expect(document.querySelector('#pricing')).toBeTruthy()
  expect(document.querySelector('#cost')).toBeTruthy()
  expect(document.querySelector('#team')).toBeTruthy()
  expect(document.querySelector('#security')).toBeTruthy()
  expect(document.querySelector('#why')).toBeTruthy()
  expect(document.querySelector('#roles')).toBeTruthy()
  expect(document.querySelector('#setup')).toBeTruthy()
  expect(document.querySelector('#faq')).toBeTruthy()
  expect(document.querySelector('#apply')).toBeTruthy()
  expect(document.querySelector('#footer')).toBeTruthy()
})

it('renders the replica bookshelf progress without Nexora branding', async () => {
  await renderHome()

  await screen.findByRole('heading', { level: 1 })
  expect(screen.getByText('01 / 08')).toBeInTheDocument()
  expect(screen.queryByText(/Nexora/i)).not.toBeInTheDocument()
})
