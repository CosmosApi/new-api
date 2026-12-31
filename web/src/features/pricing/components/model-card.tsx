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
import {
  memo,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { PublicPicker } from '@/components/public-picker'
import { Button } from '@/components/ui/button'
import { getCurrencyLabel } from '@/lib/currency'
import { getLobeIcon } from '@/lib/lobe-icon'
import { cn } from '@/lib/utils'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { DEFAULT_TOKEN_UNIT } from '../constants'
import { useBillingTime } from '../hooks/use-billing-time'
import { getBillingModeLabelKey } from '../lib/billing-mode'
import { groupOptions, vendorStyle, type GroupOption } from '../lib/catalog'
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
import type { PricingData, PricingModel, PriceType, TokenUnit } from '../types'
import { ModelPerfBadge, type ModelPerfBadgeData } from './model-perf-badge'

export interface ModelCardProps {
  model: PricingModel
  onClick: (modelName: string) => void
  priceRate?: number
  usdExchangeRate?: number
  tokenUnit?: TokenUnit
  showRechargePrice?: boolean
  selectedGroup?: string
  usableGroup?: PricingData['usable_group']
  options?: GroupOption[]
  choice?: string
  onChoose?: (modelName: string, group: string) => void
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
  const { model, onChoose } = props
  const name = model.model_name
  const [localChoice, setLocalChoice] = useState<string>()
  const options = props.options ?? groupOptions(model, props.usableGroup)
  const choice = props.choice ?? localChoice
  const quote =
    options.find((option) => option.value === props.selectedGroup) ??
    options.find((option) => option.value === choice) ??
    options.reduce<GroupOption | undefined>(
      (best, current) => (!best || current.ratio < best.ratio ? current : best),
      undefined
    )
  const selectedGroup = quote?.value ?? props.selectedGroup
  function choose(group: string) {
    if (onChoose) onChoose(name, group)
    else setLocalChoice(group)
  }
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
        selectedGroup
      ),
    }),
    [
      props.model,
      selectedGroup,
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

  const sharedUnit = dynamicSummary
    ? !dynamicSummary.isTaskUsage &&
      !dynamicSummary.isSpecialExpression &&
      dynamicSummary.primaryEntries.length > 0 &&
      dynamicSummary.primaryEntries.every((entry) => entry.unit === 'token')
    : isTokenBased && !isUnconfiguredTaskUsage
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
                    <span
                      className={
                        sharedUnit && unitLabel === tokenUnitLabel
                          ? 'sr-only'
                          : 'text-muted-foreground text-[11px] font-normal whitespace-nowrap'
                      }
                    >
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
            selectedGroup
          )}
          <span className='sr-only'> / {tokenUnitLabel}</span>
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
            selectedGroup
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
    <article
      className='m-modelcard'
      aria-label={name}
      style={
        { '--m-brand': vendorStyle(model.vendor_name).hue } as CSSProperties
      }
    >
      <div className='cv-ident'>
        <div className='fc-cardhead'>
          <span className='prm-logo' aria-hidden>
            {modelIcon ?? initial}
          </span>
          <div>
            <div className='fc-cardname'>
              <h3 className='m-id' title={name}>
                {name}
              </h3>
              <CopyButton
                value={name}
                tooltip={t('Copy model name')}
                className='pw-copy'
                iconClassName='size-3.5'
              />
            </div>
            <div className='m-caption'>
              {model.vendor_name && (
                <>
                  <i />
                  {model.vendor_name}
                  <span className='cv-dot'>·</span>
                </>
              )}
              {tags.length ? (
                <span role='group' aria-label={t('Tags')}>
                  <span title={tags.join(', ')}>
                    {tags.slice(0, 2).join(', ')}
                  </span>
                  {tags.length > 2 && <span>+{tags.length - 2}</span>}
                </span>
              ) : (
                t('No tags')
              )}
            </div>
          </div>
          {endpoints.length > 0 && (
            <div className='cv-endpoint'>
              <span>{t('Endpoints')}</span>
              <code title={endpoints.join(', ')}>
                {endpoints.slice(0, 2).join(', ')}
              </code>
              {endpoints.length > 2 && <span>+{endpoints.length - 2}</span>}
            </div>
          )}
        </div>
        <p className='m-description' title={model.description}>
          {model.description || t('No description available.')}
        </p>
        {quote && (
          <div className='fc-route'>
            <span className='cv-key'>{t('Group')}</span>
            {options.length > 1 && !props.selectedGroup ? (
              <PublicPicker
                group
                value={quote.value}
                change={choose}
                label={`${t('Group')} ${name}`}
                options={options}
              />
            ) : (
              <span className='fc-fixed' title={quote.label}>
                {quote.label}
              </span>
            )}
            <span className='m-rate'>{quote.rate}</span>
          </div>
        )}
      </div>
      <div className='cv-price' role='group' aria-label={t('Pricing')}>
        <div className='cv-bill'>
          <span>{t(getBillingModeLabelKey(model))}</span>
          {dynamicSummary?.providerCount && (
            <span className='text-muted-foreground text-[11px] break-words'>
              {t('{{count}} providers', {
                count: dynamicSummary.providerCount,
              })}
              {dynamicSummary.hasUnconfiguredProviders &&
                ` · ${t('Not configured for some providers')}`}
            </span>
          )}
          {sharedUnit && (
            <span>
              {getCurrencyLabel()} / {tokenUnitLabel} tokens
            </span>
          )}
        </div>
        <div className='m-prices'>{priceSummary}</div>
      </div>
      <ModelPerfBadge className='fc-status' perf={props.perf}>
        <Button
          variant='ghost'
          className='pw-details'
          aria-haspopup='dialog'
          onClick={() => props.onClick(name)}
        >
          {t('Details')}
          <ChevronRight size={13} aria-hidden />
        </Button>
      </ModelPerfBadge>
    </article>
  )
})
