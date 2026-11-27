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

import { cn } from '@/lib/utils'

import type { RankingPeriod } from '../types'

const PERIODS: { id: RankingPeriod; labelKey: string }[] = [
  { id: 'today', labelKey: 'Today' },
  { id: 'week', labelKey: 'Week' },
  { id: 'month', labelKey: 'Month' },
  { id: 'year', labelKey: 'Year' },
]

type RankingsHeroProps = {
  period: RankingPeriod
  onPeriodChange: (period: RankingPeriod) => void
}

/**
 * Editorial hero header for Rankings — Lora serif display title + tactile
 * segmented period selector matching the PicoAPI surface language.
 */
export function RankingsHero(props: RankingsHeroProps) {
  const { t } = useTranslation()

  return (
    <section className='border-border/60 flex flex-col gap-6 border-b pb-7 md:flex-row md:items-end md:justify-between'>
      <div className='space-y-2.5'>
        <div className='pico-eyebrow inline-flex items-center gap-2 rounded-full border px-3 py-1'>
          <span className='pico-eyebrow-dot size-1.5 rounded-full' />
          <span className='font-mono text-[10px] tracking-[0.14em]'>
            PicoAPI · {t('Your models, connected')}
          </span>
        </div>
        <h1 className='font-serif text-[clamp(2.1rem,4.6vw,3.25rem)] leading-[1.08] font-medium tracking-[-0.025em]'>
          {t('Rankings')}
        </h1>
        <p className='text-muted-foreground max-w-2xl text-sm leading-relaxed sm:text-base'>
          {t(
            'Discover the most-used models and rising vendors on the platform, updated from live usage data.'
          )}
        </p>
      </div>

      {/* Tactile segmented period tabs */}
      <div
        role='tablist'
        aria-label={t('Period')}
        className='pico-surface-panel inline-flex w-fit items-center gap-1 rounded-2xl p-1'
      >
        {PERIODS.map((p) => {
          const isActive = props.period === p.id
          return (
            <button
              key={p.id}
              role='tab'
              type='button'
              aria-selected={isActive}
              onClick={() => props.onPeriodChange(p.id)}
              className={cn(
                'focus-visible:ring-ring/40 relative rounded-xl px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:ring-2 focus-visible:outline-none sm:text-sm',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
              )}
            >
              {t(p.labelKey)}
            </button>
          )
        })}
      </div>
    </section>
  )
}
