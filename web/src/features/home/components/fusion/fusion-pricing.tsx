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
import { useTranslation } from 'react-i18next'

import { fusionDelay } from './fusion-delay'
import { FUSION_PRICING_MODELS } from './fusion-pricing-models'

function PromiseMark() {
  return (
    <svg width='14' height='14' viewBox='0 0 16 16' aria-hidden='true'>
      <path
        d='M3.2 8.2 6.4 11.2 12.8 4.4'
        fill='none'
        stroke='currentColor'
        strokeWidth='2.2'
      />
    </svg>
  )
}

function ModelMark() {
  return (
    <span className='pd-model-icon' aria-hidden='true'>
      <svg width='18' height='18' viewBox='0 0 20 20'>
        <path
          d='M10 2.4 12.1 7.6 17.6 8.2 13.5 11.8 14.8 17.2 10 14.4 5.2 17.2 6.5 11.8 2.4 8.2 7.9 7.6Z'
          fill='#C96442'
        />
      </svg>
    </span>
  )
}

function PriceCell(props: {
  label: string
  list: string
  deal: string
}) {
  return (
    <td className='pd-price tabular-nums' data-label={props.label}>
      <s className='pd-price-list'>{props.list}</s>
      <span className='pd-price-deal'>{props.deal}</span>
    </td>
  )
}

export function FusionPricing() {
  const { t } = useTranslation()

  return (
    <section className='section band' id='pricing'>
      <div className='wrap'>
        <div className='pd-head reveal'>
          <p className='kicker'>{t('Models and pricing')} · MODELS & PRICING</p>
          <h2>{t('Latest Claude models, official prices from 40% off')}</h2>
          <p className='lead'>
            {t(
              'Prices are Anthropic official standard API prices multiplied by a rate, billed in CNY: Claude Fable 5.2 at 50% of list, Claude Opus 5.5 at 40%, Claude Sonnet 5.5 at 40%. Callable models depend on the channels opened for the enterprise.'
            )}
          </p>
        </div>
        <ul className='pd-promises reveal-item' style={fusionDelay('.06s')}>
          <li>
            <PromiseMark />
            {t('Costs roll up to the owning department')}
          </li>
          <li>
            <PromiseMark />
            {t('Pay for actual usage')}
          </li>
          <li>
            <PromiseMark />
            {t('Cache reads and writes are priced separately')}
          </li>
        </ul>
        <div className='pd-table-wrap reveal-item' style={fusionDelay('.1s')}>
          <table className='pd-table'>
            <thead>
              <tr>
                <th>{t('Model')}</th>
                <th>{t('Input')}</th>
                <th>{t('Output')}</th>
                <th>{t('Cache write · 5 minutes')}</th>
                <th>{t('Cache write · 1 hour')}</th>
                <th>{t('Cache read')}</th>
                <th>{t('Best for')}</th>
              </tr>
            </thead>
            <tbody>
              {FUSION_PRICING_MODELS.map((model) => (
                <tr key={model.id}>
                  <td>
                    <div className='pd-model'>
                      <ModelMark />
                      <div>
                        <div className='pd-model-name'>
                          {model.name}
                          <span className='pd-discount tabular-nums'>
                            {t(model.discountKey)}
                          </span>
                        </div>
                        <code className='pd-model-id'>{model.id}</code>
                        <div className='pd-model-tags'>
                          {model.tags.map((tag) => (
                            <span key={tag}>{t(tag)}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <PriceCell
                    label={t('Input')}
                    list={model.input[0]}
                    deal={model.input[1]}
                  />
                  <PriceCell
                    label={t('Output')}
                    list={model.output[0]}
                    deal={model.output[1]}
                  />
                  <PriceCell
                    label={t('Cache write · 5 minutes')}
                    list={model.cacheWrite5m[0]}
                    deal={model.cacheWrite5m[1]}
                  />
                  <PriceCell
                    label={t('Cache write · 1 hour')}
                    list={model.cacheWrite1h[0]}
                    deal={model.cacheWrite1h[1]}
                  />
                  <PriceCell
                    label={t('Cache read')}
                    list={model.cacheRead[0]}
                    deal={model.cacheRead[1]}
                  />
                  <td className='pd-use'>{t(model.useKey)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className='pd-table-foot'>
            <span>
              {t(
                'Prices are in CNY per million tokens, settled in CNY. Strikethrough prices are Anthropic official standard prices converted at a fixed rate of 1 USD = 6.7 CNY. Table prices are rounded for display; billing uses the exact unit price.'
              )}
            </span>
            <a className='pd-text-link' href='#apply'>
              {t('Get an enterprise quote')} →
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
