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

import { FusionSecurity } from '../fusion-security'

it('shows the selected key control after a layer is clicked', async () => {
  const user = userEvent.setup()
  render(<FusionSecurity />)

  expect(
    screen.getByRole('heading', { name: 'Each key can have its own quota' })
  ).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Models 02' }))

  expect(
    screen.getByRole('heading', { name: 'Limit which models a key can call' })
  ).toBeInTheDocument()
})

it('moves to the next key control when the next arrow is pressed', async () => {
  const user = userEvent.setup()
  render(<FusionSecurity />)

  await user.click(screen.getByRole('button', { name: 'Next' }))

  expect(
    screen.getByRole('heading', { name: 'Limit which models a key can call' })
  ).toBeInTheDocument()
})
