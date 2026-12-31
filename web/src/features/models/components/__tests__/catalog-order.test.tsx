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
import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { expect, test } from 'vitest'

import type { CatalogSettings } from '../../catalog-order-api'
import { CatalogOrderEditor } from '../catalog-order-editor'

const catalog: CatalogSettings = {
  order: {
    top: [1, 2],
    series: [2, 1],
    groups: { 1: ['Pool', 'Direct'], 2: ['Direct'] },
    hidden: [],
    follow: false,
  },
  counts: { 1: 5, 2: 4 },
  ratios: { Pool: 0.5, Direct: 1 },
  vendors: { 1: { id: 1, name: 'OpenAI' }, 2: { id: 2, name: 'Google' } },
}
function Demo() {
  const [order, change] = useState(catalog.order)
  return <CatalogOrderEditor catalog={catalog} order={order} change={change} />
}
test('following the series order disables manual moves without overwriting the independent order', () => {
  render(<Demo />)
  const preview = within(
    screen.getByRole('region', { name: 'Top vendor preview' })
  )
  const sync = screen.getByRole('switch', {
    name: 'Follow sidebar series order',
  })
  expect(preview.getAllByRole('button')[0]).toHaveTextContent('OpenAI')
  fireEvent.click(sync)
  expect(preview.getAllByRole('button')[0]).toHaveTextContent('Google')
  expect(screen.queryByRole('button', { name: 'Move OpenAI down' })).toBeNull()
  fireEvent.click(sync)
  expect(preview.getAllByRole('button')[0]).toHaveTextContent('OpenAI')
})
test('vendor keyboard order, visibility and sidebar moves update only the appropriate preview', async () => {
  render(<Demo />)
  const preview = screen.getByRole('region', { name: 'Top vendor preview' })
  const rail = screen.getByRole('region', { name: 'Sidebar preview' })
  fireEvent.keyDown(within(preview).getAllByRole('button')[0], {
    key: 'ArrowRight',
  })
  expect(within(preview).getAllByRole('button')[0]).toHaveTextContent('Google')
  fireEvent.click(
    screen.getByRole('button', { name: 'Show Google in the top filters' })
  )
  expect(preview).not.toHaveTextContent('Google')
  expect(rail).toHaveTextContent('Gemini series')
  const tab = screen.getByRole('tab', { name: 'Sidebar groups' })
  fireEvent.mouseDown(tab, { button: 0 })
  fireEvent.click(tab)
  const first = await screen.findByRole('button', {
    name: 'Move GPT series up',
  })
  fireEvent.click(first)
  expect(within(rail).getAllByRole('button')[0]).toHaveTextContent('GPT series')
  fireEvent.click(screen.getByRole('button', { name: 'Move Pool down' }))
  expect(rail.textContent).toMatch(/Direct.*Pool.*Gemini series.*Direct/)
  expect(within(rail).getAllByText('1.00×')).toHaveLength(2)
  expect(catalog.order.groups[1]).toEqual(['Pool', 'Direct'])
})
