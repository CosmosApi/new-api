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
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'

import { FusionSetup } from '../fusion-setup'

async function renderSetup() {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <FusionSetup />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(<RouterProvider router={router} />)
}

it('shows the Python snippet after the Python setup tab is selected', async () => {
  const user = userEvent.setup()
  await renderSetup()

  expect(await screen.findByText(/OPENAI_BASE_URL/)).toBeInTheDocument()

  await user.click(screen.getByRole('tab', { name: 'Python SDK' }))

  expect(screen.getByText(/from openai import OpenAI/)).toBeInTheDocument()
  expect(screen.queryByText(/OPENAI_BASE_URL/)).not.toBeInTheDocument()
})
