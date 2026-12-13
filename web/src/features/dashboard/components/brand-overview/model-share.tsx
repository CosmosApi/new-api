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
import { ArrowDownRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Sector } from 'recharts'

import { Button } from '@/components/ui/button'
import { toIntlLocale } from '@/i18n/languages'
import { formatQuota } from '@/lib/format'

import type { ModelBreakdownRow } from '../../lib/brand-overview'
import { OverviewCard } from './overview-card'

const MAX_SLICES = 6

/** The overview groups the long tail. The receipt below keeps every model. */
export function ModelShare(props: { rows: ModelBreakdownRow[] }) {
  const { t, i18n } = useTranslation()
  const [hover, setHover] = useState<number | null>(null)
  const percent = new Intl.NumberFormat(
    toIntlLocale(i18n.resolvedLanguage || i18n.language),
    {
      style: 'percent',
      maximumFractionDigits: 1,
    }
  )
  const total = props.rows.reduce((sum, row) => sum + row.quota, 0)
  const rows = props.rows
    .slice(0, MAX_SLICES)
    .map(({ model, quota, share }) => ({ model, quota, share }))
  if (props.rows.length > MAX_SLICES) {
    const quota = props.rows
      .slice(MAX_SLICES - 1)
      .reduce((sum, row) => sum + row.quota, 0)
    rows[MAX_SLICES - 1] = {
      model: t('Other'),
      quota,
      share: total ? quota / total : 0,
    }
  }
  const slices = rows.map((row, index) => {
    const start = rows
      .slice(0, index)
      .reduce((angle, item) => angle - item.share * 360, 90)
    const gap = row.share < 1 ? Math.min(1.1, row.share * 40) : 0
    return {
      ...row,
      startAngle: start - gap,
      endAngle: start - row.share * 360 + gap,
      color: `var(--slice-${index})`,
    }
  })
  const active = hover === null ? null : slices[hover]
  return (
    <OverviewCard
      className='console-mix'
      title={t('Spend by model')}
      actions={
        <Button
          variant='ghost'
          size='icon-sm'
          render={<a href='#model-receipt' />}
          aria-label={t('Model receipt')}
        >
          <ArrowDownRight />
        </Button>
      }
    >
      {total > 0 ? (
        <div className='mix-inside' onPointerLeave={() => setHover(null)}>
          <div className='mix-ring' aria-hidden>
            <svg viewBox='0 0 160 160'>
              {slices.map((slice, index) => (
                <Sector
                  key={slice.model + slice.startAngle}
                  cx={80}
                  cy={80}
                  startAngle={slice.startAngle}
                  endAngle={slice.endAngle}
                  innerRadius={56}
                  outerRadius={hover === index ? 79 : 75}
                  fill={slice.color}
                  cornerRadius={3}
                  onPointerEnter={() => setHover(index)}
                />
              ))}
            </svg>
            <div>
              <span>{active?.model ?? t('Spend')}</span>
              <b>{formatQuota(active?.quota ?? total)}</b>
            </div>
          </div>
          <ul>
            {slices.map((slice, index) => (
              <li
                key={slice.model + slice.startAngle}
                onPointerEnter={() => setHover(index)}
                title={slice.model}
              >
                <i style={{ backgroundColor: slice.color }} />
                <span>{slice.model}</span>
                <strong>{percent.format(slice.share)}</strong>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className='text-muted-foreground'>
          {t('No model usage in this period.')}
        </p>
      )}
    </OverviewCard>
  )
}
