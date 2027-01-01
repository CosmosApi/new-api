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
import { Gauge, Layers, LayoutGrid, Rows2, X } from 'lucide-react'
import { type CSSProperties, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PublicLayout } from '@/components/layout'
import { PublicFusionFooter } from '@/components/layout/components/public-fusion-footer'
import { PageTransition } from '@/components/page-transition'
import { PublicPicker } from '@/components/public-picker'
import { Button } from '@/components/ui/button'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'

import {
  LoadingSkeleton,
  ModelCardGrid,
  ModelDetailsDrawer,
  SearchBar,
} from './components'
import { CatalogRail, VendorIcon } from './components/catalog-rail'
import {
  FILTER_ALL,
  getQuotaTypeLabels,
  getSortLabels,
  QUOTA_TYPES,
  SORT_OPTIONS,
  VIEW_MODES,
} from './constants'
import { useCatalogRail } from './hooks/use-catalog-rail'
import { useFilters } from './hooks/use-filters'
import { usePricingData } from './hooks/use-pricing-data'
import {
  catalogGroups,
  catalogNavigation,
  matchingGroup,
  sortCatalogCards,
  vendorStyle,
  type CatalogSelection,
} from './lib/catalog'

export function Pricing() {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [selectedModelName, setSelectedModelName] = useState<string | null>(
    null
  )
  const [ratio, setRatio] = useState<number | null>(null)
  const [groupVendor, setGroupVendor] = useState<string>()
  const [choices, setChoices] = useState<Record<string, string>>({})
  const {
    models,
    catalogOrder,
    groupRatio,
    usableGroup,
    endpointMap,
    autoGroups,
    isLoading,
    error,
    refetch,
    priceRate,
    usdExchangeRate,
  } = usePricingData()
  const {
    searchInput,
    sortBy,
    setSortBy,
    vendorFilter,
    groupFilter,
    quotaTypeFilter,
    tagFilter,
    tokenUnit,
    viewMode,
    showRechargePrice,
    setSearchInput,
    setVendorFilter,
    setGroupFilter,
    setQuotaTypeFilter,
    setTagFilter,
    setTokenUnit,
    setViewMode,
    filteredModels,
    availableTags,
    clearFilters,
    clearSearch,
  } = useFilters(models)
  const grid = viewMode === VIEW_MODES.TABLE
  const selected = useMemo(
    () =>
      groupFilter === FILTER_ALL
        ? undefined
        : { vendor: groupVendor, group: groupFilter },
    [groupFilter, groupVendor]
  )
  const { metrics, branches, count, vendors } = useMemo(
    () => catalogNavigation(models, usableGroup, catalogOrder),
    [models, usableGroup, catalogOrder]
  )
  const catalog = useMemo(
    () => catalogGroups(filteredModels, usableGroup, ratio),
    [filteredModels, usableGroup, ratio]
  )
  const rows = useMemo(() => {
    const visible = selected
      ? catalog.eligible.filter((model) =>
          matchingGroup(
            model,
            selected,
            catalog.options.get(model.model_name) ?? []
          )
        )
      : catalog.eligible
    if (sortBy !== SORT_OPTIONS.GROUP_ORDER) return visible
    return sortCatalogCards(visible, branches, (model) => ({
      vendor: model.vendor_name ?? '',
      name: model.model_name,
      groups: selected
        ? [selected.group]
        : (catalog.options.get(model.model_name) ?? []).map(
            (group) => group.value
          ),
    }))
  }, [catalog, branches, selected, sortBy])
  const selectedModel = rows.find(
    (model) => model.model_name === selectedModelName
  )
  const quotaLabels = getQuotaTypeLabels(t)
  const preferredGroup =
    selected?.group ?? (selectedModel && choices[selectedModel.model_name])
  const detailGroups = useMemo(() => {
    if (!preferredGroup || !Object.hasOwn(usableGroup, preferredGroup)) {
      return usableGroup
    }
    return { [preferredGroup]: usableGroup[preferredGroup], ...usableGroup }
  }, [preferredGroup, usableGroup])
  function selectGroup(next?: CatalogSelection) {
    setGroupVendor(next?.vendor)
    setGroupFilter(next?.group ?? FILTER_ALL)
  }
  const rail = useCatalogRail(
    vendorFilter === FILTER_ALL ? undefined : vendorFilter,
    selected,
    (name, option) => {
      setVendorFilter(name || FILTER_ALL)
      if (ratio !== null && name !== undefined) {
        const compatible = option
          ? option.ratio === ratio
          : metrics.vendors.get(name)?.rates.has(ratio)
        if (!compatible) setRatio(null)
      }
      selectGroup(option ? { vendor: name, group: option.value } : undefined)
    }
  )
  function reset() {
    clearFilters()
    clearSearch()
    setRatio(null)
    setGroupVendor(undefined)
  }
  return (
    <PublicLayout showMainContainer={false} disableAmbientBackdrop>
      <PageTransition appearance='public' id='top'>
        <main className='pricing-series pricing-classic'>
          <div className='pw-cap'>
            <div className='pw-hero'>
              <div className='pw-intro'>
                <div className='prm-overline'>
                  PICO ROUTER <span>/</span> {t('Model Square')}
                </div>
                <h1 className='pw-title'>{t('Model Square')}</h1>
                <p>
                  {t(
                    'Filter by group and compare model pricing and performance.'
                  )}
                </p>
              </div>
              <div className='pw-metrics'>
                <div>
                  {t('Models')}
                  <b>{formatNumber(models.length, locale)}</b>
                </div>
                <div>
                  {t('Vendors')}
                  <b>{formatNumber(metrics.vendors.size, locale)}</b>
                </div>
                <div>
                  {t('Endpoints')}
                  <b>{formatNumber(metrics.endpoints.size, locale)}</b>
                </div>
              </div>
            </div>
            <div className='cv-find'>
              <SearchBar
                value={searchInput}
                onChange={setSearchInput}
                onClear={clearSearch}
                placeholder={t(
                  'Search model name, provider, endpoint, or tag...'
                )}
              />
            </div>
            <div className='m-filter'>
              <div className='sr-matrix' role='group' aria-label={t('Vendors')}>
                <Button
                  variant='ghost'
                  className='pw-series'
                  aria-pressed={
                    vendorFilter === FILTER_ALL || !vendors.has(vendorFilter)
                  }
                  onClick={() => rail.chooseVendor()}
                  style={{ '--sr-hue': 'var(--prm-ember)' } as CSSProperties}
                >
                  <span className='sr-icon'>
                    <Layers size={18} className='prm-glyph' />
                  </span>
                  <span className='sr-name'>{t('All')}</span>
                  <span className='sr-count'>{models.length}</span>
                </Button>
                {Array.from(vendors, ([name, vendor]) => (
                  <Button
                    variant='ghost'
                    key={name}
                    className='pw-series'
                    aria-pressed={vendorFilter === name}
                    onClick={() => rail.chooseVendor(name)}
                    style={
                      {
                        '--sr-hue': vendorStyle(name).hue,
                        '--fc-brand': vendorStyle(name).brand,
                      } as CSSProperties
                    }
                  >
                    <span className='sr-icon'>
                      <VendorIcon icon={vendor.icon} />
                    </span>
                    <span className='sr-name'>{name}</span>
                    <span className='sr-count'>{vendor.count}</span>
                  </Button>
                ))}
              </div>
              <div
                className='sr-rates'
                role='group'
                aria-label={t('Group Ratio')}
              >
                <span className='sr-label'>
                  <Gauge size={16} />
                  {t('Group Ratio')}
                </span>
                <div className='sr-options'>
                  {[null, ...metrics.rates].map((r) => (
                    <Button
                      variant='ghost'
                      key={r ?? 'all'}
                      className='pw-ratio'
                      disabled={
                        r !== null &&
                        vendorFilter !== FILTER_ALL &&
                        !metrics.vendors.get(vendorFilter)?.rates.has(r)
                      }
                      aria-pressed={ratio === r}
                      onClick={() => {
                        const next = r === ratio ? null : r
                        setRatio(next)
                        if (
                          selected &&
                          next !== null &&
                          (groupRatio[selected.group] ?? 1) !== next
                        ) {
                          selectGroup()
                        }
                      }}
                    >
                      {r === null ? t('All') : `${r}×`}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            {isLoading && <LoadingSkeleton viewMode={viewMode} />}
            {error && (
              <div className='prm-empty'>
                {t('Failed to load models')}
                <Button variant='ghost' onClick={() => void refetch()}>
                  {t('Retry')}
                </Button>
              </div>
            )}
            {!isLoading && !error && (
              <div className='m-content'>
                <div className='m-scene'>
                  <CatalogRail
                    rail={rail}
                    branches={branches}
                    matches={catalog.branches}
                    count={count}
                    total={models.length}
                  />
                  <section className='m-main' aria-label={t('Models')}>
                    <div className='m-tools'>
                      <span className='prm-summary' role='status'>
                        <strong>{rows.length}</strong>
                        {t('models')}
                      </span>
                      <PublicPicker
                        label={t('Tags')}
                        prefix={t('Tags')}
                        active={tagFilter !== FILTER_ALL}
                        displayLabel={
                          tagFilter === FILTER_ALL ? t('All') : tagFilter
                        }
                        options={[
                          {
                            label: t('All Tags'),
                            value: FILTER_ALL,
                            rate: String(models.length),
                          },
                          ...availableTags.map((value) => ({
                            value,
                            label: value,
                            rate: String(
                              metrics.tagCounts.get(value.toLowerCase()) ?? 0
                            ),
                          })),
                        ]}
                        value={tagFilter}
                        change={setTagFilter}
                      />
                      <PublicPicker
                        label={t('Pricing Type')}
                        prefix={t('Pricing Type')}
                        active={quotaTypeFilter !== QUOTA_TYPES.ALL}
                        displayLabel={
                          quotaTypeFilter === QUOTA_TYPES.ALL
                            ? t('All')
                            : undefined
                        }
                        options={Object.values(QUOTA_TYPES).map((value) => ({
                          value,
                          label: quotaLabels[value],
                          rate: String(metrics.pricingCounts[value]),
                        }))}
                        value={quotaTypeFilter}
                        change={setQuotaTypeFilter}
                      />
                      <PublicPicker
                        label={t('Sort')}
                        value={sortBy}
                        options={Object.entries(getSortLabels(t)).map(
                          ([value, label]) => ({ value, label })
                        )}
                        change={setSortBy}
                      />
                      <div
                        className='prm-seg'
                        role='group'
                        aria-label={t('Unit')}
                      >
                        {(['M', 'K'] as const).map((unit) => (
                          <Button
                            variant='ghost'
                            key={unit}
                            aria-pressed={tokenUnit === unit}
                            onClick={() => setTokenUnit(unit)}
                          >
                            /1{unit}
                          </Button>
                        ))}
                      </div>
                      <div
                        className='cv-views'
                        role='group'
                        aria-label={t('Card layout')}
                      >
                        <Button
                          variant='ghost'
                          className='pw-view'
                          aria-label={t('Rows')}
                          aria-pressed={!grid}
                          onClick={() => setViewMode(VIEW_MODES.CARD)}
                        >
                          <Rows2 size={15} />
                          <span>{t('Rows')}</span>
                        </Button>
                        <Button
                          variant='ghost'
                          className='pw-view'
                          aria-label={t('Grid')}
                          aria-pressed={grid}
                          onClick={() => setViewMode(VIEW_MODES.TABLE)}
                        >
                          <LayoutGrid size={15} />
                          <span>{t('Grid')}</span>
                        </Button>
                      </div>
                    </div>
                    {selected && (
                      <div className='fc-chosen'>
                        <Button
                          variant='ghost'
                          className='pw-chip'
                          onClick={() => selectGroup()}
                        >
                          <VendorIcon
                            icon={branches.get(groupVendor ?? '')?.icon}
                          />
                          {selected.group} ·{' '}
                          {(groupRatio[selected.group] ?? 1).toFixed(2)}×{' '}
                          <X size={12} />
                        </Button>
                      </div>
                    )}
                    {rows.length ? (
                      <ModelCardGrid
                        models={rows}
                        onModelClick={setSelectedModelName}
                        grid={grid}
                        priceRate={priceRate}
                        usdExchangeRate={usdExchangeRate}
                        tokenUnit={tokenUnit}
                        showRechargePrice={showRechargePrice}
                        options={catalog.options}
                        selectedGroup={selected?.group}
                        choices={choices}
                        onChoose={(name, group) =>
                          setChoices((prev) => ({ ...prev, [name]: group }))
                        }
                        filterKey={JSON.stringify([
                          searchInput,
                          sortBy,
                          vendorFilter,
                          selected,
                          ratio,
                          quotaTypeFilter,
                          tagFilter,
                        ])}
                      />
                    ) : (
                      <div className='prm-empty'>
                        {t('No matching models')}
                        <Button variant='ghost' onClick={reset}>
                          {t('Clear filters')}
                        </Button>
                      </div>
                    )}
                  </section>
                </div>
              </div>
            )}
          </div>
        </main>
        {selectedModel && (
          <ModelDetailsDrawer
            open
            onOpenChange={(open) => {
              if (!open) setSelectedModelName(null)
            }}
            model={selectedModel}
            models={rows}
            onSelectModel={setSelectedModelName}
            groupRatio={groupRatio}
            usableGroup={detailGroups}
            endpointMap={endpointMap}
            autoGroups={autoGroups}
            priceRate={priceRate}
            usdExchangeRate={usdExchangeRate}
            tokenUnit={tokenUnit}
            showRechargePrice={showRechargePrice}
          />
        )}
      </PageTransition>
      <PublicFusionFooter />
    </PublicLayout>
  )
}
