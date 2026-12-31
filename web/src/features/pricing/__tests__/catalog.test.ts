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
import { describe, expect, it } from 'vitest'

import { catalogGroups, catalogMetrics, matchingGroup } from '../lib/catalog'
import { extractAllTags, filterBySearch } from '../lib/filters'
import { getDisplayGroupRatio } from '../lib/model-helpers'
import type { PricingModel } from '../types'

const groups = { shared: 'Shared route', trial: 'Trial route', auto: 'Auto' }
const model: PricingModel = {
  id: 1,
  model_name: 'alpha',
  vendor_name: 'A',
  description: 'First model',
  enable_groups: ['shared', 'private', 'auto'],
  group_ratio: { shared: 0.5, trial: 0, private: 0.1 },
  quota_type: 0,
  model_ratio: 1,
  completion_ratio: 3,
  tags: 'Chat,Chat',
  supported_endpoint_types: ['openai'],
}
const second: PricingModel = {
  ...model,
  id: 2,
  model_name: 'beta',
  vendor_name: 'B',
  tags: 'chat',
  enable_groups: ['all'],
}

describe('model catalog', () => {
  it('keeps administrator descriptions separate and respects accessible groups even when vendors share a route', () => {
    const { branches, options, eligible, count } = catalogGroups(
      [model, second],
      groups,
      null
    )
    expect(count).toBe(2)
    expect([...(branches.get('A')?.groups.keys() ?? [])]).toEqual(['shared'])
    expect(options.get('alpha')?.[0].description).toBe('Shared route')
    const filtered = eligible.filter((item) =>
      matchingGroup(
        item,
        { vendor: 'A', group: 'shared' },
        options.get(item.model_name) ?? []
      )
    )
    expect(filtered.map((item) => item.description)).toEqual(['First model'])
  })
  it('distinguishes the zero multiplier from all multipliers, including wildcard memberships', () => {
    const catalog = catalogGroups([model, second], groups, 0)
    expect(catalog.eligible).toEqual([second])
    expect(catalog.options.get('beta')).toMatchObject([
      { value: 'trial', rate: '0.00×' },
    ])
    expect(getDisplayGroupRatio(second, 'trial')).toBe(0)
    expect(catalogMetrics([model, second], groups).rates).toEqual([0, 0.5])
  })
  it('preserves admin tag spelling, counts each model once and combines search terms across fields', () => {
    expect(extractAllTags([model, second])).toEqual(['Chat'])
    expect(catalogMetrics([model, second], groups).tagCounts.get('chat')).toBe(
      2
    )
    expect(filterBySearch([model, second], 'alpha  OPENAI chat')).toEqual([
      model,
    ])
  })
})
