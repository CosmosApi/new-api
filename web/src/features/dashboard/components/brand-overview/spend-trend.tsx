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
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Curve } from 'recharts'

import { Button } from '@/components/ui/button'
import { toIntlLocale } from '@/i18n/languages'
import { getCurrencyDisplay } from '@/lib/currency'
import { formatNumber, formatQuota } from '@/lib/format'
import { cn } from '@/lib/utils'

import type { OverviewRange, TrendBucket } from '../../lib/brand-overview'
import { OverviewCard } from './overview-card'

// Round the chart grid in the account's display unit, preserving the raw
// quota for every data point, tooltip and total.
function scaleCeiling(peak: number) {
  const { config, meta } = getCurrencyDisplay()
  const unit =
    meta.kind === 'tokens' ? 1 : config.quotaPerUnit / meta.exchangeRate
  if (peak <= 0) return unit * 4
  const step = peak / unit / 4
  const order = 10 ** Math.floor(Math.log10(step))
  return Math.ceil(step / order) * order * 4 * unit
}

// Show fewer labels at hourly and monthly resolutions.
const LABEL_EVERY: Record<OverviewRange, number> = {
  '24h': 6,
  '7d': 1,
  '30d': 5,
}

interface SpendTrendProps {
  range: OverviewRange
  buckets: TrendBucket[]
  totalQuota: number
  calls?: number
}

/** Each point retains its keyboard target and per-model detail. */
export function SpendTrend(props: SpendTrendProps) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [active, setActive] = useState<number | null>(null)
  const [focusIndex, setFocusIndex] = useState(props.buckets.length - 1)
  const pointRefs = useRef<Array<HTMLButtonElement | null>>([])

  const hourly = props.range === '24h'
  const labelFormat = new Intl.DateTimeFormat(
    locale,
    hourly
      ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
      : { month: 'numeric', day: 'numeric' }
  )
  const tooltipFormat = new Intl.DateTimeFormat(
    locale,
    hourly
      ? { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { weekday: 'short', month: 'short', day: 'numeric' }
  )
  const gradient = useId()
  const max = scaleCeiling(Math.max(...props.buckets.map((b) => b.quota), 0))
  const points = props.buckets.map((bucket, index) => ({
    x: ((index + 0.5) * 100) / props.buckets.length,
    y: 100 - (92 * bucket.quota) / max,
  }))
  const shown = active === null ? null : props.buckets[active]
  const last = props.buckets.length - 1

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    let next = focusIndex
    if (event.key === 'ArrowRight') next = Math.min(last, focusIndex + 1)
    else if (event.key === 'ArrowLeft') next = Math.max(0, focusIndex - 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    else return
    event.preventDefault()
    setFocusIndex(next)
    pointRefs.current[next]?.focus()
  }

  return (
    <OverviewCard
      title={t('Spend trend')}
      className='console-trend'
      actions={
        props.calls ? (
          <span className='console-average'>
            {t('Average per call')}{' '}
            <b>{formatQuota(props.totalQuota / props.calls)}</b>
          </span>
        ) : null
      }
    >
      <div className='trend-plot'>
        <div className='trend-scale' aria-hidden>
          {[1, 0.75, 0.5, 0.25, 0].map((fraction) => (
            <div key={fraction} style={{ top: `${100 - 92 * fraction}%` }}>
              <span>{formatQuota(max * fraction)}</span>
            </div>
          ))}
        </div>
        <svg viewBox='0 0 100 100' preserveAspectRatio='none' aria-hidden>
          <defs>
            <linearGradient id={gradient} x1='0' x2='0' y1='0' y2='1'>
              <stop offset='0%' stopColor='currentColor' stopOpacity='.35' />
              <stop offset='100%' stopColor='currentColor' stopOpacity='.02' />
            </linearGradient>
          </defs>
          <Curve
            type='monotoneX'
            points={points}
            baseLine={100}
            fill={`url(#${gradient})`}
            stroke='none'
          />
          <Curve
            type='monotoneX'
            points={points}
            stroke='currentColor'
            strokeWidth={3}
            fill='none'
            strokeLinecap='round'
            vectorEffect='non-scaling-stroke'
          />
        </svg>
        {shown && active !== null && (
          <div
            role='status'
            className='trend-tooltip'
            style={{
              left: `clamp(0px, calc(${points[active].x}% - 6.25rem), 100% - 12.5rem)`,
            }}
          >
            <p className='text-muted-foreground'>
              {tooltipFormat.format(new Date(shown.start * 1000))}
            </p>
            <p className='font-figure mt-0.5 text-base'>
              {formatQuota(shown.quota)}
            </p>
            <p className='text-muted-foreground'>
              {t('{{count}} calls', {
                count: formatNumber(shown.count, locale),
              })}
            </p>
            {shown.topModels.length > 0 && (
              <ul className='mt-1.5 flex flex-col gap-0.5 border-t pt-1.5'>
                {shown.topModels.map((m) => (
                  <li key={m.model} className='flex justify-between gap-3'>
                    <span className='truncate'>{m.model}</span>
                    <span className='tabular-nums'>{formatQuota(m.quota)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div
          role='group'
          data-range={props.range}
          aria-label={t('Spend trend')}
          onKeyDown={moveFocus}
          onPointerLeave={() => setActive(null)}
          className='trend-targets'
        >
          {props.buckets.map((bucket, i) => {
            const date = new Date(bucket.start * 1000)
            const label = i % LABEL_EVERY[props.range] === 0 || i === last
            return (
              <Button
                variant='ghost'
                key={bucket.start}
                ref={(el) => {
                  pointRefs.current[i] = el
                }}
                type='button'
                tabIndex={i === focusIndex ? 0 : -1}
                aria-label={`${tooltipFormat.format(date)}: ${formatQuota(bucket.quota)}`}
                onPointerEnter={() => setActive(i)}
                onClick={() => setActive(i)}
                onFocus={() => {
                  setActive(i)
                  setFocusIndex(i)
                }}
                onBlur={() => setActive(null)}
                className={cn('trend-target', active === i && 'is-active')}
              >
                {(props.range === '7d' || active === i || i === last) && (
                  <span
                    className='trend-point'
                    style={{ top: `${points[i].y}%` }}
                  />
                )}
                {label && (
                  <span className='trend-date' aria-hidden>
                    {labelFormat.format(date)}
                  </span>
                )}
              </Button>
            )
          })}
        </div>
      </div>
    </OverviewCard>
  )
}
