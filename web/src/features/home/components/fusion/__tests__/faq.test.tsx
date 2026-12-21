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
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'

import { FusionFaq } from '../fusion-faq'

it('expands a collapsed answer when its question is clicked', async () => {
  const user = userEvent.setup()
  render(<FusionFaq />)

  const question = screen.getByRole('button', {
    name: /How is PicoAPI different from calling the official API directly/,
  })
  expect(question).toHaveAttribute('aria-expanded', 'true')

  await user.click(question)
  expect(question).toHaveAttribute('aria-expanded', 'false')

  await user.click(question)
  expect(question).toHaveAttribute('aria-expanded', 'true')
})

it('shows only billing questions after the billing filter is selected', async () => {
  const user = userEvent.setup()
  render(<FusionFaq />)

  await user.click(screen.getByRole('button', { name: 'Billing and setup' }))

  expect(
    screen.getByRole('button', {
      name: /Where do I see prices, and how does the group ratio change the charge/,
    })
  ).toBeInTheDocument()
  expect(
    screen.queryByRole('button', {
      name: /How is PicoAPI different from calling the official API directly/,
    })
  ).not.toBeInTheDocument()
})
