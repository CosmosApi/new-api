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
import { Layers, Sparkles } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PublicLayout } from '@/components/layout'
import { Footer } from '@/components/layout/components/footer'
import { PageTransition } from '@/components/page-transition'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'
import { getLobeIcon } from '@/lib/lobe-icon'
import { cn } from '@/lib/utils'

import {
  EmptyState,
  LoadingSkeleton,
  ModelCardGrid,
  ModelDetailsDrawer,
  PricingSidebar,
  PricingTable,
  PricingToolbar,
  SearchBar,
} from './components'
import { EXCLUDED_GROUPS, FILTER_ALL, VIEW_MODES } from './constants'
import { useFilters } from './hooks/use-filters'
import { usePricingData } from './hooks/use-pricing-data'

const QUICK_VENDOR_LIMIT = 10

export function Pricing() {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [selectedModelName, setSelectedModelName] = useState<string | null>(
    null
  )

  const {
    models,
    vendors,
    groupRatio,
    usableGroup,
    endpointMap,
    autoGroups,
    isLoading,
    priceRate,
    usdExchangeRate,
  } = usePricingData()

  const {
    searchInput,
    sortBy,
    vendorFilter,
    groupFilter,
    quotaTypeFilter,
    endpointTypeFilter,
    tagFilter,
    tokenUnit,
    viewMode,
    showRechargePrice,
    setSearchInput,
    setSortBy,
    setVendorFilter,
    setGroupFilter,
    setQuotaTypeFilter,
    setEndpointTypeFilter,
    setTagFilter,
    setTokenUnit,
    setViewMode,
    setShowRechargePrice,
    filteredModels,
    hasActiveFilters,
    activeFilterCount,
    availableTags,
    clearFilters,
    clearSearch,
  } = useFilters(models || [])

  const handleModelClick = useCallback((modelName: string) => {
    setSelectedModelName(modelName)
  }, [setSelectedModelName])

  const selectedModel = useMemo(
    () =>
      selectedModelName
        ? (models || []).find(
            (model) => model.model_name === selectedModelName
          ) || null
        : null,
    [models, selectedModelName]
  )

  const availableGroups = useMemo(
    () =>
      Object.keys(usableGroup || {}).filter(
        (g) => !EXCLUDED_GROUPS.includes(g)
      ),
    [usableGroup]
  )

  const catalogMetrics = useMemo(() => {
    const list = models || []
    const vendorCounts = new Map<string, number>()
    const endpointSet = new Set<string>()
    for (const model of list) {
      if (model.vendor_name) {
        vendorCounts.set(
          model.vendor_name,
          (vendorCounts.get(model.vendor_name) ?? 0) + 1
        )
      }
      for (const ep of model.supported_endpoint_types ?? []) {
        endpointSet.add(ep)
      }
    }
    const quickVendors = (vendors || [])
      .map((vendor) => ({
        name: vendor.name,
        icon: vendor.icon,
        count: vendorCounts.get(vendor.name) ?? 0,
      }))
      .filter((vendor) => vendor.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, QUICK_VENDOR_LIMIT)

    return {
      totalModels: list.length,
      activeVendorCount: vendorCounts.size,
      endpointCount: endpointSet.size,
      quickVendors,
    }
  }, [models, vendors])

  const handleClearAll = useCallback(() => {
    clearFilters()
    clearSearch()
  }, [clearFilters, clearSearch])

  const renderPricingContent = () => {
    if (filteredModels.length === 0) {
      return (
        <EmptyState
          searchQuery={searchInput}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearAll}
        />
      )
    }

    if (viewMode === VIEW_MODES.CARD) {
      return (
        <ModelCardGrid
          models={filteredModels}
          onModelClick={handleModelClick}
          priceRate={priceRate}
          usdExchangeRate={usdExchangeRate}
          tokenUnit={tokenUnit}
          showRechargePrice={showRechargePrice}
          selectedGroup={groupFilter}
        />
      )
    }

    return (
      <PricingTable
        models={filteredModels}
        priceRate={priceRate}
        usdExchangeRate={usdExchangeRate}
        tokenUnit={tokenUnit}
        showRechargePrice={showRechargePrice}
        selectedGroup={groupFilter}
        onModelClick={handleModelClick}
      />
    )
  }

  if (isLoading) {
    return (
      <PublicLayout showMainContainer={false}>
        <div className='mx-auto w-full max-w-[1640px] px-4 pt-20 pb-12 sm:px-6 lg:px-8'>
          <LoadingSkeleton viewMode={viewMode} />
        </div>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout showMainContainer={false}>
      <PageTransition className='relative mx-auto w-full max-w-[1640px] px-4 pt-20 pb-14 sm:px-6 sm:pt-24 lg:px-8'>
        {/* Editorial Split Hero */}
        <header className='border-border/60 mb-7 border-b pb-7 sm:mb-9 sm:pb-8'>
          <div className='flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-2xl'>
              <div className='pico-eyebrow mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1'>
                <span className='pico-eyebrow-dot size-1.5 rounded-full' />
                <span className='font-mono text-[10px] tracking-[0.14em]'>
                  PicoAPI · {t('One API. Many possibilities.')}
                </span>
              </div>
              <h1 className='font-serif text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.08] font-medium tracking-[-0.025em]'>
                {t('Model Square')}
              </h1>
              <p className='text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base'>
                {t(
                  'Discover curated AI models, compare pricing and capabilities, and choose the right model for every scenario.'
                )}
              </p>
            </div>

            {/* Live Catalog Telemetry Strip */}
            <dl className='pico-surface-panel divide-border/60 grid w-full grid-cols-3 divide-x rounded-2xl lg:w-auto lg:min-w-[340px]'>
              <div className='px-4 py-3'>
                <dt className='text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase'>
                  {t('Models')}
                </dt>
                <dd className='text-foreground mt-1 font-mono text-xl font-semibold tabular-nums'>
                  {formatNumber(catalogMetrics.totalModels, locale)}
                </dd>
              </div>
              <div className='px-4 py-3'>
                <dt className='text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase'>
                  {t('Vendors')}
                </dt>
                <dd className='text-foreground mt-1 font-mono text-xl font-semibold tabular-nums'>
                  {formatNumber(catalogMetrics.activeVendorCount, locale)}
                </dd>
              </div>
              <div className='px-4 py-3'>
                <dt className='text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase'>
                  {t('Endpoints')}
                </dt>
                <dd className='text-foreground mt-1 font-mono text-xl font-semibold tabular-nums'>
                  {formatNumber(catalogMetrics.endpointCount, locale)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Command Search + Interactive Quick Provider Dock */}
          <div className='mt-6 space-y-3.5'>
            <SearchBar
              value={searchInput}
              onChange={setSearchInput}
              onClear={clearSearch}
              placeholder={t(
                'Search model name, provider, endpoint, or tag...'
              )}
              className='max-w-3xl'
            />

            {catalogMetrics.quickVendors.length > 0 && (
              <div
                role='group'
                aria-label={t('All Vendors')}
                className='no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-1'
              >
                <button
                  type='button'
                  data-active={vendorFilter === FILTER_ALL}
                  onClick={() => setVendorFilter(FILTER_ALL)}
                  className={cn(
                    'pico-provider-pill inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-xs font-medium',
                    vendorFilter === FILTER_ALL
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Sparkles
                    aria-hidden
                    className={cn(
                      'size-3.5',
                      vendorFilter === FILTER_ALL
                        ? 'text-primary'
                        : 'text-muted-foreground'
                    )}
                  />
                  <span>{t('All Vendors')}</span>
                  <span className='bg-muted/80 text-muted-foreground rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums'>
                    {formatNumber(catalogMetrics.totalModels, locale)}
                  </span>
                </button>

                {catalogMetrics.quickVendors.map((vendor) => {
                  const active = vendorFilter === vendor.name
                  return (
                    <button
                      key={vendor.name}
                      type='button'
                      data-active={active}
                      onClick={() =>
                        setVendorFilter(active ? FILTER_ALL : vendor.name)
                      }
                      className={cn(
                        'pico-provider-pill inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-xs font-medium',
                        active
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <span
                        aria-hidden
                        className='flex size-4 shrink-0 items-center justify-center'
                      >
                        {vendor.icon ? (
                          getLobeIcon(vendor.icon, 16)
                        ) : (
                          <Layers className='size-3.5' />
                        )}
                      </span>
                      <span>{vendor.name}</span>
                      <span
                        className={cn(
                          'rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums',
                          active
                            ? 'bg-primary/15 text-primary'
                            : 'bg-muted/80 text-muted-foreground'
                        )}
                      >
                        {formatNumber(vendor.count, locale)}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </header>

        <div className='grid gap-5 xl:grid-cols-[272px_minmax(0,1fr)]'>
          <PricingSidebar
            quotaTypeFilter={quotaTypeFilter}
            endpointTypeFilter={endpointTypeFilter}
            vendorFilter={vendorFilter}
            groupFilter={groupFilter}
            tagFilter={tagFilter}
            onQuotaTypeChange={setQuotaTypeFilter}
            onEndpointTypeChange={setEndpointTypeFilter}
            onVendorChange={setVendorFilter}
            onGroupChange={setGroupFilter}
            onTagChange={setTagFilter}
            vendors={vendors || []}
            groups={availableGroups}
            groupRatios={groupRatio}
            tags={availableTags}
            models={models || []}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
            className='hover-scrollbar sticky top-20 hidden max-h-[calc(100dvh-6rem)] self-start overflow-y-auto xl:block'
          />

          <main className='min-w-0 space-y-4'>
            <PricingToolbar
              filteredCount={filteredModels.length}
              totalCount={models?.length}
              sortBy={sortBy}
              onSortChange={setSortBy}
              tokenUnit={tokenUnit}
              onTokenUnitChange={setTokenUnit}
              showRechargePrice={showRechargePrice}
              onRechargePriceChange={setShowRechargePrice}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              quotaTypeFilter={quotaTypeFilter}
              endpointTypeFilter={endpointTypeFilter}
              vendorFilter={vendorFilter}
              groupFilter={groupFilter}
              tagFilter={tagFilter}
              onQuotaTypeChange={setQuotaTypeFilter}
              onEndpointTypeChange={setEndpointTypeFilter}
              onVendorChange={setVendorFilter}
              onGroupChange={setGroupFilter}
              onTagChange={setTagFilter}
              vendors={vendors || []}
              groups={availableGroups}
              groupRatios={groupRatio}
              tags={availableTags}
              models={models || []}
              hasActiveFilters={hasActiveFilters}
              activeFilterCount={activeFilterCount}
              onClearFilters={clearFilters}
            />

            {renderPricingContent()}
          </main>
        </div>

        {selectedModel && (
          <ModelDetailsDrawer
            open={Boolean(selectedModel)}
            onOpenChange={(open) => {
              if (!open) setSelectedModelName(null)
            }}
            model={selectedModel}
            models={filteredModels}
            onSelectModel={setSelectedModelName}
            groupRatio={groupRatio || {}}
            usableGroup={usableGroup || {}}
            endpointMap={
              (endpointMap as Record<
                string,
                { path?: string; method?: string }
              >) || {}
            }
            autoGroups={autoGroups || []}
            priceRate={priceRate ?? 1}
            usdExchangeRate={usdExchangeRate ?? 1}
            tokenUnit={tokenUnit}
            showRechargePrice={showRechargePrice}
          />
        )}
      </PageTransition>
      <Footer />
    </PublicLayout>
  )
}
