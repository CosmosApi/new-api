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
import { expect, it, vi } from 'vitest'

import { FusionPool } from '../fusion-pool'

vi.mock('@/features/pricing/hooks/use-pricing-data', () => ({
  usePricingData: () => ({
    models: [{ model_name: 'example-model' }],
    groupRatio: { default: 1, premium: 2 },
    isLoading: false,
  }),
}))

it('shows published catalog counts and leaves unpublished traffic figures empty', () => {
  render(<FusionPool />)

  expect(screen.getByText('Published models')).toBeInTheDocument()
  expect(screen.getByText('1')).toBeInTheDocument()
  expect(screen.getByText('Pricing groups')).toBeInTheDocument()
  expect(screen.getByText('2')).toBeInTheDocument()
  expect(screen.getAllByText('Not published').length).toBeGreaterThan(0)
  expect(screen.getByText('No public traffic series is available.')).toBeInTheDocument()
  expect(screen.queryByText('83.73%')).not.toBeInTheDocument()
})
