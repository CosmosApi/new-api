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
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Filter,
  RotateCcw,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { DataTableViewModeToggle } from '@/components/data-table'
import {
  sideDrawerContentClassName,
  sideDrawerFormClassName,
  sideDrawerHeaderClassName,
} from '@/components/drawer-layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

import {
  ENDPOINT_TYPES,
  FILTER_ALL,
  QUOTA_TYPES,
  getEndpointTypeLabels,
  getQuotaTypeLabels,
  getSortLabels,
  type SortOption,
  type ViewMode,
} from '../constants'
import { getModelQuotaType, parseTags } from '../lib/filters'
import type { PricingModel, PricingVendor, TokenUnit } from '../types'
import { PricingSidebar } from './pricing-sidebar'

export interface PricingToolbarProps {
  filteredCount: number
  totalCount?: number
  sortBy: string
  onSortChange: (value: string) => void
  tokenUnit: TokenUnit
  onTokenUnitChange: (value: TokenUnit) => void
  showRechargePrice: boolean
  onRechargePriceChange: (value: boolean) => void
  viewMode: ViewMode
  onViewModeChange: (value: ViewMode) => void
  quotaTypeFilter: string
  endpointTypeFilter: string
  vendorFilter: string
  groupFilter: string
  tagFilter: string
  onQuotaTypeChange: (value: string) => void
  onEndpointTypeChange: (value: string) => void
  onVendorChange: (value: string) => void
  onGroupChange: (value: string) => void
  onTagChange: (value: string) => void
  vendors: PricingVendor[]
  groups: string[]
  groupRatios?: Record<string, number>
  tags: string[]
  models: PricingModel[]
  hasActiveFilters: boolean
  activeFilterCount: number
  onClearFilters: () => void
}

type FacetOption = {
  value: string
  label: string
  meta?: string | number
}

function formatGroupRatio(ratio: number | undefined): string | undefined {
  if (ratio == null) return undefined
  const formatted = Number.isInteger(ratio)
    ? ratio.toString()
    : ratio.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')
  return `x${formatted}`
}

function FacetDropdown(props: {
  label: string
  value: string
  allValue: string
  allLabel: string
  options: FacetOption[]
  onChange: (value: string) => void
}) {
  const isFiltered = props.value !== props.allValue
  const selected = props.options.find((opt) => opt.value === props.value)
  const displayValue = isFiltered
    ? (selected?.label ?? props.value)
    : props.allLabel

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <Button
            type='button'
            variant='outline'
            size='sm'
            className={cn(
              'h-8 max-w-[190px] gap-1.5 rounded-full px-3 text-xs font-medium transition-all duration-200',
              isFiltered
                ? 'border-primary/50 bg-primary/10 text-foreground hover:bg-primary/15'
                : 'border-border/75 bg-background/70 text-muted-foreground hover:border-primary/35 hover:text-foreground'
            )}
          />
        }
      >
        <span className='text-muted-foreground/80 shrink-0 font-normal'>
          {props.label}
        </span>
        <span
          className={cn(
            'truncate',
            isFiltered ? 'text-primary font-semibold' : 'text-foreground'
          )}
        >
          {displayValue}
        </span>
        <ChevronDown className='size-3.5 shrink-0 opacity-60' />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='start'
        className='max-h-72 w-56 overflow-y-auto rounded-xl'
      >
        <DropdownMenuGroup>
          {props.options.map((option) => {
            const active = props.value === option.value
            return (
              <DropdownMenuItem
                key={option.value}
                onClick={() => props.onChange(option.value)}
                className='justify-between gap-2 rounded-lg'
              >
                <span className='flex min-w-0 items-center gap-2'>
                  <Check
                    className={cn(
                      'size-3.5 shrink-0',
                      active ? 'text-primary opacity-100' : 'opacity-0'
                    )}
                  />
                  <span className='truncate'>{option.label}</span>
                </span>
                {option.meta != null && (
                  <span className='text-muted-foreground shrink-0 font-mono text-[11px] tabular-nums'>
                    {option.meta}
                  </span>
                )}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function PricingToolbar(props: PricingToolbarProps) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const sortLabels = getSortLabels(t)
  const quotaTypeLabels = getQuotaTypeLabels(t)
  const endpointTypeLabels = getEndpointTypeLabels(t)

  const counts = useMemo(() => {
    const tags = new Map<string, number>()
    const endpoints = new Map<string, number>()
    const quotas = { token: 0, request: 0, task: 0 }
    for (const model of props.models) {
      for (const tag of new Set(
        parseTags(model.tags).map((item) => item.toLowerCase())
      )) {
        tags.set(tag, (tags.get(tag) ?? 0) + 1)
      }
      for (const endpoint of new Set(model.supported_endpoint_types ?? [])) {
        endpoints.set(endpoint, (endpoints.get(endpoint) ?? 0) + 1)
      }
      const quotaType = getModelQuotaType(model)
      if (quotaType) quotas[quotaType]++
    }
    return { tags, endpoints, quotas }
  }, [props.models])

  const groupOptions: FacetOption[] = [
    { value: FILTER_ALL, label: t('All Groups') },
    ...props.groups.map((group) => ({
      value: group,
      label: group === 'default' ? t('Default') : group,
      meta: formatGroupRatio(props.groupRatios?.[group]),
    })),
  ]

  const quotaOptions: FacetOption[] = [
    {
      value: QUOTA_TYPES.ALL,
      label: quotaTypeLabels[QUOTA_TYPES.ALL],
      meta: props.models.length,
    },
    {
      value: QUOTA_TYPES.TOKEN,
      label: quotaTypeLabels[QUOTA_TYPES.TOKEN],
      meta: counts.quotas.token,
    },
    {
      value: QUOTA_TYPES.REQUEST,
      label: quotaTypeLabels[QUOTA_TYPES.REQUEST],
      meta: counts.quotas.request,
    },
    {
      value: QUOTA_TYPES.TASK,
      label: quotaTypeLabels[QUOTA_TYPES.TASK],
      meta: counts.quotas.task,
    },
  ]

  const endpointOptions: FacetOption[] = [
    {
      value: ENDPOINT_TYPES.ALL,
      label: endpointTypeLabels[ENDPOINT_TYPES.ALL],
      meta: props.models.length,
    },
    ...Object.entries(endpointTypeLabels)
      .filter(([value]) => value !== ENDPOINT_TYPES.ALL)
      .map(([value, label]) => ({
        value,
        label,
        meta: counts.endpoints.get(value) ?? 0,
      }))
      .filter((option) => Number(option.meta) > 0),
  ]

  const tagOptions: FacetOption[] = [
    {
      value: FILTER_ALL,
      label: t('All Tags'),
      meta: props.models.length,
    },
    ...props.tags.map((tag) => ({
      value: tag,
      label: tag,
      meta: counts.tags.get(tag.toLowerCase()) ?? 0,
    })),
  ]

  return (
    <div className='pico-surface-panel rounded-2xl px-3.5 py-2.5 sm:px-4'>
      <div className='flex flex-wrap items-center justify-between gap-2.5'>
        {/* Left: Compact Facet Filter Pills (Desktop) + Mobile Filter Drawer Trigger */}
        <div className='flex min-w-0 flex-wrap items-center gap-2'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={() => setMobileFiltersOpen(true)}
            className='h-8 gap-1.5 rounded-full px-3 text-xs md:hidden'
          >
            <Filter className='size-3.5' />
            {t('Filter')}
            {props.activeFilterCount > 0 && (
              <Badge className='ml-0.5 size-4 justify-center p-0 text-[10px]'>
                {props.activeFilterCount}
              </Badge>
            )}
          </Button>

          <div className='hidden flex-wrap items-center gap-2 md:flex'>
            {props.groups.length > 0 && (
              <FacetDropdown
                label={t('Groups')}
                value={props.groupFilter}
                allValue={FILTER_ALL}
                allLabel={t('All')}
                options={groupOptions}
                onChange={props.onGroupChange}
              />
            )}
            <FacetDropdown
              label={t('Pricing Type')}
              value={props.quotaTypeFilter}
              allValue={QUOTA_TYPES.ALL}
              allLabel={t('All')}
              options={quotaOptions}
              onChange={props.onQuotaTypeChange}
            />
            {endpointOptions.length > 1 && (
              <FacetDropdown
                label={t('Endpoint Type')}
                value={props.endpointTypeFilter}
                allValue={ENDPOINT_TYPES.ALL}
                allLabel={t('All')}
                options={endpointOptions}
                onChange={props.onEndpointTypeChange}
              />
            )}
            {props.tags.length > 0 && (
              <FacetDropdown
                label={t('Tags')}
                value={props.tagFilter}
                allValue={FILTER_ALL}
                allLabel={t('All')}
                options={tagOptions}
                onChange={props.onTagChange}
              />
            )}
            {props.hasActiveFilters && (
              <Button
                type='button'
                variant='ghost'
                size='sm'
                onClick={props.onClearFilters}
                className='text-muted-foreground hover:text-foreground h-8 gap-1 rounded-full px-2.5 text-xs'
              >
                <RotateCcw className='size-3' />
                {t('Reset')}
              </Button>
            )}
          </div>
        </div>

        {/* Right: Count, Sort & View Mode */}
        <div className='flex shrink-0 flex-wrap items-center gap-2'>
          <div className='text-muted-foreground mr-1 flex items-baseline gap-1.5 text-xs sm:text-sm'>
            <span className='bg-primary/80 size-1.5 self-center rounded-full' />
            <span className='text-foreground font-mono font-semibold tabular-nums'>
              {formatNumber(props.filteredCount, locale)}
            </span>
            <span>{props.filteredCount === 1 ? t('model') : t('models')}</span>
            {props.totalCount != null &&
              props.filteredCount !== props.totalCount && (
                <span className='text-muted-foreground/65 font-mono text-xs tabular-nums'>
                  / {formatNumber(props.totalCount, locale)}
                </span>
              )}
          </div>

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              render={
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='bg-background/60 h-8 gap-1.5 rounded-full px-3 text-xs'
                />
              }
            >
              <ArrowUpDown className='size-3.5' />
              <span>{sortLabels[props.sortBy as SortOption] || t('Sort')}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-48 rounded-xl'>
              <DropdownMenuGroup>
                {Object.entries(sortLabels).map(([value, label]) => (
                  <DropdownMenuItem
                    key={value}
                    onClick={() => props.onSortChange(value)}
                    className='gap-2 rounded-lg'
                  >
                    <Check
                      className={cn(
                        'size-4 shrink-0',
                        props.sortBy === value ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DataTableViewModeToggle
            value={props.viewMode}
            onChange={props.onViewModeChange}
          />
        </div>
      </div>

      <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <SheetContent
          side='left'
          className={sideDrawerContentClassName('sm:max-w-md')}
        >
          <SheetHeader className={sideDrawerHeaderClassName()}>
            <SheetTitle>{t('Filter')}</SheetTitle>
            <SheetDescription>
              {t('Filter models by provider, group, type, endpoint, and tags.')}
            </SheetDescription>
          </SheetHeader>
          <div className={sideDrawerFormClassName('gap-0')}>
            <PricingSidebar
              quotaTypeFilter={props.quotaTypeFilter}
              endpointTypeFilter={props.endpointTypeFilter}
              vendorFilter={props.vendorFilter}
              groupFilter={props.groupFilter}
              tagFilter={props.tagFilter}
              onQuotaTypeChange={props.onQuotaTypeChange}
              onEndpointTypeChange={props.onEndpointTypeChange}
              onVendorChange={props.onVendorChange}
              onGroupChange={props.onGroupChange}
              onTagChange={props.onTagChange}
              vendors={props.vendors}
              groups={props.groups}
              groupRatios={props.groupRatios}
              tags={props.tags}
              models={props.models}
              hasActiveFilters={props.hasActiveFilters}
              onClearFilters={props.onClearFilters}
              className='border-0 bg-transparent p-0 shadow-none backdrop-blur-none'
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
