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
import { expect, test } from 'vitest'

import { buildRankingTimeAxis } from '../time-axis'

test('today keeps idle hours before, between and after active hours on the Beijing axis', () => {
  const buckets = [
    { ts: '2026-12-28T16:00:00Z', label: '00:00' },
    { ts: '2026-12-28T17:00:00Z', label: '01:00' },
    { ts: '2026-12-28T18:00:00Z', label: '02:00' },
    { ts: '2026-12-28T19:00:00Z', label: '03:00' },
    { ts: '2026-12-28T20:00:00Z', label: '04:00' },
  ]
  const axis = buildRankingTimeAxis([buckets[1], buckets[3]], buckets)

  expect(axis.domain.map(axis.formatLabel)).toEqual([
    '00:00',
    '01:00',
    '02:00',
    '03:00',
    '04:00',
  ])
})

test('without an hourly timeline, stacked points share one tick per timestamp, not per label', () => {
  const first = { ts: '2025-12-29T00:00:00Z', label: 'Dec 29' }
  const last = { ts: '2026-12-29T00:00:00Z', label: 'Dec 29' }
  const axis = buildRankingTimeAxis([first, first, last])

  expect(axis.domain).toEqual([first.ts, last.ts])
  expect(axis.formatLabel(first.ts)).toBe('Dec 29')
})
