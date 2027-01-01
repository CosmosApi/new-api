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

import {
  catalogGroups,
  catalogMetrics,
  catalogNavigation,
  matchingGroup,
  sortCatalogCards,
} from '../lib/catalog'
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

it('keeps a complete stable index across price sorts and appends new vendors after ranked entries', () => {
  const models = [
    { ...model, vendor_id: 2 },
    { ...second, vendor_id: -1 },
    { ...second, model_name: 'new', vendor_id: 3, vendor_name: 'C' },
  ]
  const order = {
    top: [-1, 2],
    series: [2, -1],
    groups: { '-1': ['trial', 'shared'] },
    hidden: [3],
    follow: false,
  }
  const first = catalogNavigation(models, groups, order)
  const reversed = catalogNavigation([...models].reverse(), groups, {
    ...order,
    follow: true,
  })
  expect([...first.branches.keys()]).toEqual(['A', 'B', 'C'])
  expect([...reversed.branches.keys()]).toEqual(['A', 'B', 'C'])
  expect([...(first.branches.get('B')?.groups.keys() ?? [])]).toEqual([
    'trial',
    'shared',
  ])
  expect([...first.vendors.keys()]).toEqual(['B', 'A'])
  expect([...reversed.vendors.keys()]).toEqual(['A', 'B'])
  expect(first.metrics.vendors.size).toBe(3)
})

describe('catalog card order', () => {
  const products = [
    { ...model, vendor_id: 1 },
    { ...second, vendor_id: 2, model_name: 'zulu' },
    { ...second, vendor_id: 2, model_name: 'beta', enable_groups: ['shared'] },
    { ...second, vendor_id: 2, model_name: 'delta', enable_groups: ['trial'] },
    {
      ...model,
      vendor_id: 3,
      vendor_name: 'C',
      model_name: 'absent',
      enable_groups: [],
    },
  ]
  const order = {
    top: [1, 2],
    series: [2, 1],
    groups: { 2: ['trial', 'shared'] },
    hidden: [2],
    follow: false,
  }

  function names(settings = order, ratio: number | null = null) {
    const { branches } = catalogNavigation(products, groups, settings)
    const { eligible, options } = catalogGroups(products, groups, ratio)
    return sortCatalogCards(eligible, branches, (item) => ({
      vendor: item.vendor_name ?? '',
      groups: (options.get(item.model_name) ?? []).map((o) => o.value),
      name: item.model_name,
    })).map((item) => item.model_name)
  }

  it('follows series and group priority rather than the top filter order, with unmatched cards last', () => {
    expect(names()).toEqual(['delta', 'zulu', 'beta', 'alpha', 'absent'])
    expect(
      names({ ...order, series: [1, 2], groups: { 2: ['shared', 'trial'] } })
    ).toEqual(['alpha', 'beta', 'zulu', 'delta', 'absent'])
  })

  it('ranks a wildcard model once using only groups matching the active multiplier', () => {
    expect(names(order, 0.5)).toEqual(['beta', 'zulu', 'alpha'])
    expect(names(order, 0)).toEqual(['delta', 'zulu'])
  })
})
