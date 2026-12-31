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
import { EXCLUDED_GROUPS } from '../constants'
import type { PricingData, PricingModel } from '../types'
import { getModelQuotaType, parseTags } from './filters'
import { getAvailableGroups, getConfiguredGroupRatio } from './model-helpers'

type UsableGroup = PricingData['usable_group']

// Only the series heading and accent are decorative. The catalog supplies
// vendor names, icons, memberships, descriptions and prices.
const series = new Map<string, [string, string]>([
  ['openai', ['GPT', '#427562']],
  ['anthropic', ['Claude', '#d56b43']],
  ['google', ['Gemini', '#487ce6']],
  ['deepseek', ['DeepSeek', '#416ff2']],
  ['alibaba', ['Qwen', '#7154d9']],
  ['moonshot', ['Kimi', '#73655c']],
  ['zhipu', ['GLM', '#345fec']],
  ['minimax', ['MiniMax', '#d93660']],
  ['xai', ['Grok', '#646982']],
])

export function vendorStyle(name?: string) {
  const [family, hue] = series.get(name?.trim().toLowerCase() ?? '') ?? [
    name,
    'var(--prm-ember)',
  ]
  return { family, hue }
}

export function groupOptions(model: PricingModel, usable?: UsableGroup) {
  const names = usable
    ? getAvailableGroups(model, usable)
    : (model.enable_groups ?? []).filter(
        (name) => !EXCLUDED_GROUPS.includes(name)
      )
  return names.map((value) => {
    const config = usable?.[value]
    const ratio = getConfiguredGroupRatio(model.group_ratio ?? {}, value)
    return {
      value,
      label: value,
      ratio,
      rate: `${ratio.toFixed(2)}×`,
      description: typeof config === 'string' ? config : config?.desc,
    }
  })
}

export type GroupOption = ReturnType<typeof groupOptions>[number]
export type CatalogSelection = { vendor?: string; group: string }

export function catalogGroups(
  models: PricingModel[],
  usable: UsableGroup,
  rate: number | null
) {
  const branches = new Map<
    string,
    { icon?: string; groups: Map<string, GroupOption> }
  >()
  const options = new Map<string, GroupOption[]>()
  const names = new Set<string>()
  const eligible = models.filter((model) => {
    const groups = groupOptions(model, usable).filter(
      (option) => rate === null || option.ratio === rate
    )
    if (rate !== null && !groups.length) return false
    options.set(model.model_name, groups)
    if (groups.length) {
      const vendor = model.vendor_name ?? ''
      let branch = branches.get(vendor)
      if (!branch) {
        branch = { icon: model.vendor_icon, groups: new Map() }
        branches.set(vendor, branch)
      }
      for (const option of groups) {
        branch.groups.set(option.value, option)
        names.add(option.value)
      }
    }
    return true
  })
  return { branches, options, eligible, count: names.size }
}

export function matchingGroup(
  model: PricingModel,
  selection: CatalogSelection,
  options: GroupOption[]
) {
  return (
    (selection.vendor === undefined ||
      (model.vendor_name ?? '') === selection.vendor) &&
    options.some((option) => option.value === selection.group)
  )
}

export function catalogMetrics(
  models: PricingModel[],
  usableGroup: UsableGroup
) {
  const vendors = new Map<
    string,
    { icon?: string; count: number; rates: Set<number> }
  >()
  const endpoints = new Set<string>()
  const rates = new Set<number>()
  const tagCounts = new Map<string, number>()
  const pricingCounts = { all: models.length, token: 0, request: 0, task: 0 }
  for (const model of models) {
    const name = model.vendor_name ?? ''
    const vendor = vendors.get(name) ?? {
      icon: model.vendor_icon,
      count: 0,
      rates: new Set<number>(),
    }
    vendor.count++
    if (name) vendors.set(name, vendor)
    for (const ep of model.supported_endpoint_types ?? []) endpoints.add(ep)
    for (const option of groupOptions(model, usableGroup)) {
      vendor.rates.add(option.ratio)
      rates.add(option.ratio)
    }
    for (const tag of new Set(
      parseTags(model.tags).map((tag) => tag.toLowerCase())
    )) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
    }
    const kind = getModelQuotaType(model)
    if (kind) pricingCounts[kind]++
  }
  return {
    vendors,
    endpoints,
    rates: [...rates].sort((a, b) => a - b),
    tagCounts,
    pricingCounts,
  }
}
