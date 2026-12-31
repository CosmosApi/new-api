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
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, test } from 'vitest'

import { CatalogRail } from '../components/catalog-rail'
import { useCatalogRail } from '../hooks/use-catalog-rail'
import { catalogGroups, type CatalogSelection } from '../lib/catalog'

const sample = {
  id: 1,
  model_name: 'a',
  vendor_name: 'OpenAI',
  vendor_id: 1,
  enable_groups: ['shared', 'fast', 'plain'],
  quota_type: 0,
  model_ratio: 1,
  completion_ratio: 1,
}
const all = catalogGroups(
  [
    sample,
    { ...sample, id: 2, model_name: 'b', vendor_id: 2, vendor_name: 'Google' },
  ],
  { shared: 'Shared note', fast: 'Fast note', plain: '   ' },
  null
)

function Demo() {
  const [vendor, setVendor] = useState<string>()
  const [selected, setSelected] = useState<CatalogSelection>()
  const rail = useCatalogRail(vendor, selected, (name, option) => {
    setVendor(name)
    setSelected(option && { vendor: name, group: option.value })
  })
  return (
    <>
      <button type='button' onClick={() => rail.chooseVendor('OpenAI')}>
        OpenAI
      </button>
      <CatalogRail
        rail={rail}
        branches={all.branches}
        matches={all.branches}
        count={all.count}
        total={2}
      />
      <output>{selected?.group}</output>
    </>
  )
}
test('vendor highlights matching groups without removing siblings or inventing empty notes', () => {
  render(<Demo />)
  fireEvent.click(screen.getByText('OpenAI'))
  expect(screen.getByText('Shared note')).toBeVisible()
  expect(screen.getByText('Fast note')).toBeVisible()
  expect(screen.getByText('Gemini series')).toBeVisible()
  const groups = screen.getByText('Shared note').closest('.fc-twigs')
  expect(groups?.querySelectorAll('button')).toHaveLength(3)
  expect(groups?.querySelector('svg')).toBeNull()
  expect(
    screen.getAllByRole('button', { name: /^plain /i })[0]
  ).not.toHaveAttribute('aria-expanded')
  fireEvent.click(screen.getByText('Collapse descriptions'))
  expect(screen.queryByText('Fast note')).toBeNull()
  fireEvent.click(screen.getByText('Expand descriptions'))
  expect(screen.getByText('Shared note')).toBeVisible()
})
test('repeated group clicks toggle only its own note and keep the result filter', () => {
  render(<Demo />)
  fireEvent.click(screen.getByText('OpenAI'))
  const group = screen.getAllByRole('button', { name: /^fast /i })[0]
  fireEvent.click(group)
  fireEvent.click(group)
  expect(screen.getByRole('status')).toHaveTextContent('fast')
  expect(group).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByText('Shared note')).toBeNull()
  fireEvent.click(group)
  expect(screen.getByText('Fast note')).toBeVisible()
  expect(screen.queryByText('Shared note')).toBeNull()
})
test('returning to a folded family reopens that family without affecting other series', () => {
  render(<Demo />)
  fireEvent.click(screen.getByRole('button', { name: /toggle GPT series/i }))
  fireEvent.click(screen.getByRole('button', { name: /toggle Gemini series/i }))
  fireEvent.click(screen.getByText('OpenAI'))
  expect(screen.getByText('Shared note')).toBeVisible()
  expect(
    screen.getByRole('button', { name: /toggle Gemini series/i })
  ).toHaveAttribute('aria-expanded', 'false')
})
