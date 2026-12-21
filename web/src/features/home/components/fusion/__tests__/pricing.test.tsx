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
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { FusionPricing } from '../fusion-pricing'

async function renderPricing() {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <FusionPricing />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(<RouterProvider router={router} />)
}

it('shows the rebuild Claude price table without loading the site catalog', async () => {
  await renderPricing()

  expect(
    await screen.findByRole('heading', {
      name: 'Latest Claude models, official prices from 40% off',
    })
  ).toBeInTheDocument()
  expect(screen.getByRole('columnheader', { name: 'Model' })).toBeInTheDocument()
  expect(screen.getByRole('columnheader', { name: 'Input' })).toBeInTheDocument()
  expect(
    screen.getByRole('columnheader', { name: 'Output' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('columnheader', { name: 'Cache write · 5 minutes' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('columnheader', { name: 'Cache write · 1 hour' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('columnheader', { name: 'Cache read' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('columnheader', { name: 'Best for' })
  ).toBeInTheDocument()
  expect(screen.getByText('Claude Fable 5.2')).toBeInTheDocument()
  expect(screen.getByText('claude-fable-5-2')).toBeInTheDocument()
  expect(screen.getByText('Claude Opus 5.5')).toBeInTheDocument()
  expect(screen.getByText('claude-opus-5-5')).toBeInTheDocument()
  expect(screen.getByText('Claude Sonnet 5.5')).toBeInTheDocument()
  expect(screen.getByText('claude-sonnet-5-5')).toBeInTheDocument()
  expect(screen.getAllByText('¥26.80').length).toBeGreaterThan(0)
  expect(screen.getAllByText('¥134.00').length).toBeGreaterThan(0)
  expect(screen.getAllByText('¥0.670').length).toBeGreaterThan(0)
  expect(
    screen.getByRole('link', { name: /Get an enterprise quote/ })
  ).toHaveAttribute('href', '#apply')
  expect(
    screen.queryByText('No public models are listed yet.')
  ).not.toBeInTheDocument()
})
