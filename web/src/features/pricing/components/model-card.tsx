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
import { ChevronRight } from 'lucide-react'
import { memo, useMemo, type PointerEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getLobeIcon } from '@/lib/lobe-icon'
import { cn } from '@/lib/utils'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { DEFAULT_TOKEN_UNIT } from '../constants'
import { useBillingTime } from '../hooks/use-billing-time'
import {
  getCardExamplePrice,
  getDynamicDisplayGroupRatio,
  getDynamicPriceUnitLabelKey,
  getDynamicPricingSummary,
  isUnconfiguredTaskUsageModel,
} from '../lib/dynamic-price'
import { parseTags } from '../lib/filters'
import { isTokenBasedModel } from '../lib/model-helpers'
import { formatPrice, formatRequestPrice } from '../lib/price'
import { taskPriceLabel, taskUsageUnitLabel } from '../lib/task-price-display'
import type { PricingModel, PriceType, TokenUnit } from '../types'
import { ModelBillingModeBadge } from './model-billing-mode-badge'
import { ModelPerfBadge, type ModelPerfBadgeData } from './model-perf-badge'

function trackCardSpotlight(event: PointerEvent<HTMLDivElement>) {
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
  el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
}

export interface ModelCardProps {
  model: PricingModel
  onClick: (modelName: string) => void
  priceRate?: number
  usdExchangeRate?: number
  tokenUnit?: TokenUnit
  showRechargePrice?: boolean
  selectedGroup?: string
  perf?: ModelPerfBadgeData
}

export const ModelCard = memo(function ModelCard(props: ModelCardProps) {
  const { t, i18n } = useTranslation()
  const tokenUnit = props.tokenUnit ?? DEFAULT_TOKEN_UNIT
  const priceRate = props.priceRate ?? 1
  const usdExchangeRate = props.usdExchangeRate ?? 1
  const showRechargePrice = props.showRechargePrice ?? false
  const isTokenBased = isTokenBasedModel(props.model)
  const tokenUnitLabel = tokenUnit === 'K' ? '1K' : '1M'
  const tags = parseTags(props.model.tags)
  const groups = props.model.enable_groups || []
  const endpoints = props.model.supported_endpoint_types || []
  const modelIconKey = props.model.icon || props.model.vendor_icon
  const modelIcon = modelIconKey ? getLobeIcon(modelIconKey, 24) : null
  const initial = props.model.model_name?.charAt(0).toUpperCase() || '?'
  const isUnconfiguredTaskUsage = isUnconfiguredTaskUsageModel(props.model)
  const billingTime = useBillingTime(props.model.billing_expr)
  const currency = useSystemConfigStore((state) => state.config.currency)
  const dynamicPriceOptions = useMemo(
    () => ({
      now: billingTime === undefined ? undefined : new Date(billingTime),
      tokenUnit,
      showRechargePrice,
      priceRate,
      usdExchangeRate,
      groupRatioMultiplier: getDynamicDisplayGroupRatio(
        props.model,
        props.selectedGroup
      ),
    }),
    [
      props.model,
      props.selectedGroup,
      billingTime,
      tokenUnit,
      showRechargePrice,
      priceRate,
      usdExchangeRate,
    ]
  )
  const dynamicSummary = useMemo(
    () => getDynamicPricingSummary(props.model, dynamicPriceOptions),
    // Currency is read indirectly by the price formatter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.model, dynamicPriceOptions, currency]
  )
  const cardExamplePrice = useMemo(
    () => getCardExamplePrice(props.model, dynamicPriceOptions),
    // Currency is read indirectly by the price formatter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.model, dynamicPriceOptions, currency]
  )

  let priceSummary: ReactNode
  if (dynamicSummary) {
    const cacheReadEntries = dynamicSummary.secondaryEntries.filter(
      (entry) => entry.field === 'cacheReadPrice' && entry.unit === 'token'
    )
    if (dynamicSummary.isSpecialExpression) {
      priceSummary = (
        <div className='col-span-full min-w-0'>
          <span className='text-warning text-xs font-medium'>
            {t('Special billing expression')}
          </span>
          <code className='text-muted-foreground mt-0.5 line-clamp-1 block font-mono text-xs break-all'>
            {dynamicSummary.rawExpression}
          </code>
        </div>
      )
    } else if (
      dynamicSummary.primaryEntries.length > 0 ||
      cacheReadEntries.length > 0
    ) {
      priceSummary = (
        <>
          {[
            dynamicSummary.primaryEntries.slice(
              0,
              dynamicSummary.providerCount ? 2 : undefined
            ),
            cacheReadEntries,
          ]
            .flat()
            .map((entry) => {
              const unitLabelKey = getDynamicPriceUnitLabelKey(entry)
              const unitLabel = taskUsageUnitLabel(
                entry,
                i18n.language,
                unitLabelKey ? t(unitLabelKey) : tokenUnitLabel
              )
              let label: ReactNode = null
              if (entry.labelKind !== 'schema') {
                label = t(entry.shortLabel)
              } else {
                label = taskPriceLabel(
                  entry.description,
                  entry.shortLabel,
                  i18n.language
                )
              }
              return (
                <div
                  key={entry.key}
                  className={cn(
                    'flex min-w-0 flex-col gap-0.5',
                    dynamicSummary.isTaskUsage && 'col-span-full'
                  )}
                >
                  {label && (
                    <span className='text-muted-foreground text-[11px] font-medium break-words whitespace-normal'>
                      {label}
                    </span>
                  )}
                  <span className='text-foreground flex flex-wrap items-baseline gap-x-1 font-mono text-[13.5px] font-semibold tabular-nums'>
                    <span>{entry.formattedRange ?? entry.formatted}</span>
                    <span className='text-muted-foreground text-[11px] font-normal whitespace-nowrap'>
                      {' '}
                      / {unitLabel}
                    </span>
                  </span>
                </div>
              )
            })}
          {dynamicSummary.isTimePricing && (
            <span className='text-muted-foreground col-span-full text-[11px]'>
              {t('Current period price')}
            </span>
          )}
          {dynamicSummary.isMixedBilling && (
            <span className='text-muted-foreground col-span-full text-[11px]'>
              {t('Token or per-call pricing')}
            </span>
          )}
          {cardExamplePrice && (
            <span className='text-muted-foreground col-span-full text-[11px] break-words'>
              {cardExamplePrice.label} ≈ {cardExamplePrice.formatted}
            </span>
          )}
          {dynamicSummary.isTaskUsage &&
            dynamicSummary.tierCount > 1 &&
            dynamicSummary.tier?.label &&
            !dynamicSummary.primaryEntries.some(
              (entry) => entry.formattedRange
            ) && (
              <span className='text-muted-foreground col-span-full text-[11px] break-words'>
                ({dynamicSummary.tier.label})
              </span>
            )}
        </>
      )
    } else {
      priceSummary = (
        <span className='text-muted-foreground col-span-full text-xs'>
          {dynamicSummary.hasUnconfiguredProviders
            ? t('Usage-based billing · price not configured')
            : t('Dynamic Pricing')}
        </span>
      )
    }
  } else if (isUnconfiguredTaskUsage) {
    priceSummary = (
      <span className='text-muted-foreground col-span-full text-xs'>
        {t('Usage-based billing · price not configured')}
      </span>
    )
  } else if (isTokenBased) {
    const prices: { type: PriceType; label: string }[] = [
      { type: 'input', label: t('Input') },
      { type: 'output', label: t('Output') },
      ...(props.model.cache_ratio != null
        ? [{ type: 'cache' as const, label: t('Cached') }]
        : []),
    ]
    priceSummary = prices.map((price) => (
      <div key={price.type} className='flex min-w-0 flex-col gap-0.5'>
        <span className='text-muted-foreground text-[11px] font-medium'>
          {price.label}
        </span>
        <span className='text-foreground font-mono text-[13.5px] font-semibold whitespace-nowrap tabular-nums'>
          {formatPrice(
            props.model,
            price.type,
            tokenUnit,
            showRechargePrice,
            priceRate,
            usdExchangeRate,
            props.selectedGroup
          )}
          <span className='text-muted-foreground text-[11px] font-normal'>
            {' '}
            / {tokenUnitLabel}
          </span>
        </span>
      </div>
    ))
  } else {
    priceSummary = (
      <div className='col-span-full flex min-w-0 flex-col gap-0.5'>
        <span className='text-foreground font-mono text-[13.5px] font-semibold whitespace-nowrap tabular-nums'>
          {formatRequestPrice(
            props.model,
            showRechargePrice,
            priceRate,
            usdExchangeRate,
            props.selectedGroup
          )}
          <span className='text-muted-foreground text-[11px] font-normal'>
            {' '}
            / {t('request')}
          </span>
        </span>
      </div>
    )
  }

  return (
    <Card
      data-card-hover='false'
      onPointerMove={trackCardSpotlight}
      className='pico-model-card pico-model-strip group/model ring-border/75 hover:ring-primary/35 min-w-0 gap-0 py-0'
    >
      <div className='grid grid-cols-1 items-center gap-4 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(250px,1.95fr)_minmax(165px,1.05fr)_minmax(240px,1.4fr)_minmax(235px,1.15fr)_auto] lg:gap-5'>
        {/* Zone 1: Model Identity, Vendor & Concise Summary */}
        <div className='flex min-w-0 items-start gap-3.5'>
          <div
            aria-hidden
            className='border-border/75 bg-background/90 flex size-10 shrink-0 items-center justify-center rounded-xl border shadow-[0_1px_2px_rgba(13,22,39,0.06)] transition-transform duration-300 group-hover/model:scale-[1.04]'
          >
            {modelIcon || (
              <span className='text-muted-foreground font-serif text-base font-semibold'>
                {initial}
              </span>
            )}
          </div>
          <div className='min-w-0 flex-1'>
            <div className='flex items-center gap-1.5'>
              <h3
                className='text-foreground truncate font-mono text-[14.5px] leading-snug font-semibold tracking-[-0.01em]'
                title={props.model.model_name}
              >
                {props.model.model_name}
              </h3>
              <CopyButton
                value={props.model.model_name}
                tooltip={t('Copy model name')}
                className='text-muted-foreground hover:text-foreground size-6 shrink-0 rounded-md'
                iconClassName='size-3.5'
              />
            </div>

            <div className='mt-1 flex flex-wrap items-center gap-x-2 gap-y-1'>
              {props.model.vendor_name && (
                <span
                  className='text-muted-foreground inline-flex max-w-full items-center gap-1.5 truncate text-xs font-medium'
                  title={props.model.vendor_name}
                >
                  <span
                    aria-hidden
                    className='bg-primary/70 size-1.5 shrink-0 rounded-full'
                  />
                  <span className='truncate'>{props.model.vendor_name}</span>
                </span>
              )}
              {tags.length > 0 && (
                <div
                  role='group'
                  aria-label={t('Tags')}
                  className='text-muted-foreground flex min-w-0 items-center gap-1 text-[11px]'
                >
                  <span className='sr-only'>{t('Tags')}</span>
                  <span
                    className='bg-muted/70 text-foreground/80 max-w-[160px] truncate rounded-md px-1.5 py-0.5'
                    title={tags.join(', ')}
                  >
                    {tags.slice(0, 2).join(', ')}
                  </span>
                  {tags.length > 2 && (
                    <span
                      className='bg-muted/50 text-muted-foreground shrink-0 rounded-md px-1.5 py-0.5 font-mono'
                      title={tags.slice(2).join(', ')}
                    >
                      +{tags.length - 2}
                    </span>
                  )}
                </div>
              )}
            </div>

            <p className='text-muted-foreground/90 mt-1 line-clamp-1 text-xs leading-5'>
              {props.model.description || t('No description available.')}
            </p>
          </div>
        </div>

        {/* Zone 2: Endpoints & Groups */}
        <div className='min-w-0'>
          {groups.length > 0 || endpoints.length > 0 ? (
            <dl className='flex flex-col gap-1.5 text-xs'>
              {endpoints.length > 0 && (
                <div className='flex min-w-0 items-center gap-1.5'>
                  <dt className='text-muted-foreground/75 shrink-0 font-mono text-[10px] tracking-wider uppercase'>
                    {t('Endpoints')}
                  </dt>
                  <dd className='flex min-w-0 items-center gap-1'>
                    <span
                      className='bg-muted/55 text-foreground/85 truncate rounded-md px-1.5 py-0.5 font-mono text-[11px]'
                      title={endpoints.join(', ')}
                    >
                      {endpoints.slice(0, 2).join(', ')}
                    </span>
                    {endpoints.length > 2 && (
                      <span
                        className='text-muted-foreground shrink-0 font-mono text-[11px]'
                        title={endpoints.slice(2).join(', ')}
                      >
                        +{endpoints.length - 2}
                      </span>
                    )}
                  </dd>
                </div>
              )}
              {groups.length > 0 && (
                <div className='flex min-w-0 items-center gap-1.5'>
                  <dt className='text-muted-foreground/75 shrink-0 font-mono text-[10px] tracking-wider uppercase'>
                    {t('Groups')}
                  </dt>
                  <dd className='flex min-w-0 items-center gap-1'>
                    <span
                      className='text-foreground/85 truncate font-medium'
                      title={groups.join(', ')}
                    >
                      {groups[0] === 'default' ? t('Default') : groups[0]}
                    </span>
                    {groups.length > 1 && (
                      <span
                        className='text-muted-foreground shrink-0 font-mono text-[11px]'
                        title={groups.slice(1).join(', ')}
                      >
                        +{groups.length - 1}
                      </span>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <span className='text-muted-foreground/50 font-mono text-xs'>
              —
            </span>
          )}
        </div>

        {/* Zone 3: Dedicated Inset Pricing Ledger Capsule */}
        <div
          role='group'
          aria-label={t('Pricing')}
          className='pico-model-price-well flex min-w-0 flex-col gap-1.5 rounded-xl px-3.5 py-2.5'
        >
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <ModelBillingModeBadge model={props.model} appearance='caption' />
            {dynamicSummary?.providerCount && (
              <span className='text-muted-foreground text-[11px] break-words'>
                {t('{{count}} providers', {
                  count: dynamicSummary.providerCount,
                })}
                {dynamicSummary.hasUnconfiguredProviders &&
                  ` · ${t('Not configured for some providers')}`}
              </span>
            )}
          </div>
          <div className='flex flex-wrap items-baseline gap-x-4 gap-y-1.5'>
            {priceSummary}
          </div>
        </div>

        {/* Zone 4: Live 24h Telemetry Strip */}
        <div className='border-border/55 min-w-0 border-t pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5'>
          <ModelPerfBadge perf={props.perf} />
        </div>

        {/* Zone 5: Primary Action */}
        <div className='flex shrink-0 items-center justify-end'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => props.onClick(props.model.model_name || '')}
            className='group/btn border-border/80 bg-background/75 hover:border-primary/45 hover:bg-primary/10 hover:text-primary h-8 gap-1 rounded-full px-3.5 text-xs font-medium transition-all duration-200'
          >
            {t('Details')}
            <ChevronRight
              aria-hidden
              className='size-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5'
            />
          </Button>
        </div>
      </div>
    </Card>
  )
})
