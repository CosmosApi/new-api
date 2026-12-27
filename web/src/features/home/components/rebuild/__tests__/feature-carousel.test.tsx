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
import { expect, it } from 'vitest'

import { cases } from '../cases'
import { FeatureCarousel } from '../feature-carousel'

it('shows eight cases, wraps around and keeps the active page in sync', () => {
  render(<FeatureCarousel />)
  const active = (index: number) => {
    const name = cases[index].en.title
    expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    expect(screen.getByRole('button', { name })).toHaveAttribute(
      'aria-current',
      'true'
    )
  }
  expect(cases).toHaveLength(8)
  active(0)
  fireEvent.click(screen.getByRole('button', { name: 'Previous card' }))
  active(7)
  fireEvent.click(screen.getByRole('button', { name: 'Next card' }))
  active(0)
  fireEvent.click(screen.getByRole('button', { name: cases[3].en.title }))
  active(3)
  fireEvent.keyDown(screen.getByRole('button', { name: cases[3].en.title }), {
    key: 'ArrowRight',
  })
  active(4)
  // The test environment requests reduced motion, so autoplay starts paused.
  fireEvent.click(screen.getByRole('button', { name: 'Play' }))
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
  expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()
})

it('returns keyboard focus to the active card after switching in details', () => {
  render(<FeatureCarousel />)
  const dialog = screen.getByRole('dialog', { hidden: true })
  dialog.setAttribute('open', '')
  const next = within(dialog).getByRole('button', { name: 'Next card' })
  next.focus()
  fireEvent.click(next)
  // Chrome dispatches close before blurring the button inside the dialog.
  fireEvent(dialog, new Event('close'))
  dialog.removeAttribute('open')
  const trigger = screen.getByRole('button', { name: 'Details' })
  expect(trigger).toHaveFocus()
  fireEvent.keyDown(trigger, { key: 'ArrowLeft' })
  expect(
    screen.getByRole('heading', { name: cases[0].en.title })
  ).toBeInTheDocument()
})
