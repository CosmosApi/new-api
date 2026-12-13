// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { TableEmpty } from '../table-empty'

it('keeps the no-results row transparent on hover across the full table width', () => {
  render(
    <table>
      <tbody>
        <TableEmpty title='No keys' colSpan={6} />
      </tbody>
    </table>
  )
  expect(screen.getByRole('cell')).toHaveAttribute('colspan', '6')
  expect(screen.getByRole('row')).toHaveClass('hover:bg-transparent!')
})
