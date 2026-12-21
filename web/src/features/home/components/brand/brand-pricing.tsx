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
import { Link } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { getDynamicPricingSummary } from '@/features/pricing/lib/dynamic-price'
import { getDisplayGroupRatio } from '@/features/pricing/lib/model-helpers'
import { formatPrice } from '@/features/pricing/lib/price'
import type { PricingModel } from '@/features/pricing/types'

function priceOf(
  model: PricingModel,
  field: string,
  priceRate: number,
  usdExchangeRate: number
): string {
  const summary = getDynamicPricingSummary(model, {
    tokenUnit: 'M',
    priceRate,
    usdExchangeRate,
    groupRatioMultiplier: getDisplayGroupRatio(model),
  })
  const entry = summary?.entries.find(
    (item) => item.field === field && item.unit === 'token'
  )
  if (entry) return entry.formattedRange ?? entry.formatted
  if (field === 'inputPrice') {
    return formatPrice(model, 'input', 'M', false, priceRate, usdExchangeRate)
  }
  if (field === 'outputPrice') {
    return formatPrice(model, 'output', 'M', false, priceRate, usdExchangeRate)
  }
  if (field === 'cacheReadPrice') {
    return formatPrice(model, 'cache', 'M', false, priceRate, usdExchangeRate)
  }
  if (field === 'cacheCreatePrice') {
    return formatPrice(
      model,
      'create_cache',
      'M',
      false,
      priceRate,
      usdExchangeRate
    )
  }
  return '—'
}

export function BrandPricing() {
  const { t } = useTranslation()
  const { models, isLoading, error, priceRate, usdExchangeRate } =
    usePricingData()
  const rows = useMemo(
    () =>
      [...models].sort((a, b) => a.model_name.localeCompare(b.model_name)),
    [models]
  )

  return (
    <section className='border-y pico-paper-rule px-6 py-20 md:py-28'>
      <div className='mx-auto max-w-5xl'>
        <p className='pico-paper-kicker'>{t('Models and pricing')}</p>
        <h2 className='pico-paper-title mt-4 text-3xl md:text-5xl'>
          {t('See the price of each model')}
        </h2>
        <p className='text-muted-foreground mt-5 max-w-2xl text-sm leading-relaxed md:text-base'>
          {t(
            'Prices come from this site. The table uses the same display rule as the pricing page: the lowest group ratio available for that model. Open the pricing page for every group.'
          )}
        </p>
        {isLoading ? (
          <p className='text-muted-foreground mt-10 text-sm'>
            {t('Loading pricing...')}
          </p>
        ) : null}
        {error ? (
          <p className='mt-10 text-sm text-[#b42318]'>
            {t('Pricing data is unavailable right now.')}
          </p>
        ) : null}
        {!isLoading && !error && rows.length === 0 ? (
          <p className='text-muted-foreground mt-10 text-sm'>
            {t('No public models are listed yet.')}
          </p>
        ) : null}
        {rows.length > 0 ? (
          <div className='pico-paper-card mt-10 overflow-x-auto rounded-2xl'>
            <table className='w-full min-w-[720px] text-left text-sm'>
              <thead className='text-muted-foreground border-b pico-paper-rule'>
                <tr>
                  <th className='px-4 py-3 font-medium'>{t('Model')}</th>
                  <th className='px-4 py-3 font-medium'>{t('Input')}</th>
                  <th className='px-4 py-3 font-medium'>{t('Output')}</th>
                  <th className='px-4 py-3 font-medium'>{t('Cache read')}</th>
                  <th className='px-4 py-3 font-medium'>{t('Cache write')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((model) => (
                  <tr
                    key={model.model_name}
                    className='border-b pico-paper-rule last:border-b-0'
                  >
                    <td className='px-4 py-3 font-medium'>{model.model_name}</td>
                    <td className='px-4 py-3 font-mono tabular-nums'>
                      {priceOf(model, 'inputPrice', priceRate, usdExchangeRate)}
                    </td>
                    <td className='px-4 py-3 font-mono tabular-nums'>
                      {priceOf(model, 'outputPrice', priceRate, usdExchangeRate)}
                    </td>
                    <td className='px-4 py-3 font-mono tabular-nums'>
                      {priceOf(
                        model,
                        'cacheReadPrice',
                        priceRate,
                        usdExchangeRate
                      )}
                    </td>
                    <td className='px-4 py-3 font-mono tabular-nums'>
                      {priceOf(
                        model,
                        'cacheCreatePrice',
                        priceRate,
                        usdExchangeRate
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        <p className='text-muted-foreground mt-4 text-xs'>
          {t('Prices are per 1M tokens. A dash means that price is not set.')}
        </p>
        <Link
          to='/pricing'
          className='mt-6 inline-flex text-sm font-medium text-[#c96442] underline-offset-4 hover:underline'
        >
          {t('View all prices')}
        </Link>
      </div>
    </section>
  )
}
