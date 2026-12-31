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
import { beforeEach, expect, it } from 'vitest'

import { AuthLayout } from '../auth-layout'

beforeEach(() => {
  HTMLCanvasElement.prototype.getContext = () => null
})

async function renderAuthLayout(account = false) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <AuthLayout account={account}>
          <h1>Sign in</h1>
        </AuthLayout>
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/sign-in'] }),
  })
  await router.load()
  render(<RouterProvider router={router} />)
}

it('reuses the rebuilt gateway layout with Pico Router branding', async () => {
  await renderAuthLayout()

  expect(
    await screen.findByRole('heading', { name: 'Sign in' })
  ).toBeInTheDocument()
  expect(screen.getAllByText(/Router/).length).toBeGreaterThan(0)
  expect(
    screen.getByRole('heading', {
      level: 2,
      name: 'A unified intelligent scheduling platform for enterprise teams',
    })
  ).toBeInTheDocument()
  expect(screen.getByText('Pico Router / Access gateway')).toBeInTheDocument()
  expect(screen.getByText('Secure session')).toBeInTheDocument()
  expect(screen.getByText('PR/AUTH')).toBeInTheDocument()
  expect(screen.getAllByText('picorouter.com').length).toBeGreaterThan(0)
  expect(screen.queryByText('ZCloudAPI')).not.toBeInTheDocument()
  expect(screen.queryByText('有邀请码？')).not.toBeInTheDocument()
  expect(
    screen.queryByText('One Key, All models at your fingertips.')
  ).not.toBeInTheDocument()
})

it('retains the secure form and legal links in the sign-in and sign-up layout', async () => {
  await renderAuthLayout(true)
  expect(
    await screen.findByRole('heading', { name: 'Sign in' })
  ).toBeInTheDocument()
  expect(screen.getByText('PR/AUTH')).toBeInTheDocument()
  expect(
    screen.getByText('Manage model access, usage and teamwork in one account.')
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
    'href',
    '/privacy-policy'
  )
  expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute(
    'href',
    '/user-agreement'
  )
  expect(
    screen.getByRole('button', { name: /Switch to (light|dark) theme/ })
  ).toBeEnabled()
  expect(screen.queryByText('Local preview ready')).not.toBeInTheDocument()
})
