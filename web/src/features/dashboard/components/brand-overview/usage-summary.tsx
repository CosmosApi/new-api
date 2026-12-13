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
import { Activity, ArrowRight, Coins, Layers } from 'lucide-react'
import { Trans, useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { toIntlLocale } from '@/i18n/languages'
import { formatCompactNumber, formatNumber, formatQuota } from '@/lib/format'

import type {
  OverviewRange,
  TrendBucket,
  UsageSummary,
} from '../../lib/brand-overview'
import { StatCard } from '../ui/stat-card'
import { OverviewCard } from './overview-card'

// One sentence per range so each language can phrase the period naturally.
const SENTENCE_KEYS: Record<OverviewRange, string> = {
  '24h':
    'In the last 24 hours you made <num>{{count}}</num> calls and spent <num>{{spend}}</num>.',
  '7d': 'In the last 7 days you made <num>{{count}}</num> calls and spent <num>{{spend}}</num>.',
  '30d':
    'In the last 30 days you made <num>{{count}}</num> calls and spent <num>{{spend}}</num>.',
}

interface UsageSummaryCardProps {
  range: OverviewRange
  summary: UsageSummary
  buckets: TrendBucket[]
  /** Set while the onboarding card already offers the next step. */
  hideCallToAction?: boolean
}

/** The overview's opening line: what was spent, and on what. */
export function UsageSummaryCard(props: UsageSummaryCardProps) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const { current, previous } = props.summary
  const percent = new Intl.NumberFormat(locale, {
    style: 'percent',
    signDisplay: 'exceptZero',
    maximumFractionDigits: 1,
  })

  if (current.count === 0) {
    return (
      <OverviewCard className='console-empty'>
        <p className='font-serif text-2xl leading-snug font-medium tracking-tight text-balance md:text-3xl'>
          {t('No calls in this period yet.')}
        </p>
        <p className='text-muted-foreground mt-3 text-sm'>
          {t(
            'Create an API key, point your client at this site and your usage will appear here.'
          )}
        </p>
        {!props.hideCallToAction && (
          <Button size='sm' className='group mt-5' render={<Link to='/keys' />}>
            {t('Create API Key')}
            <ArrowRight className='transition-transform group-hover:translate-x-0.5' />
          </Button>
        )}
      </OverviewCard>
    )
  }

  const delta = (currentValue: number, prior: number) => {
    if (prior <= 0) return t('No previous data')
    const value = (currentValue - prior) / prior
    return (
      <span className='console-delta' title={t('vs. previous period')}>
        <span>{percent.format(value)}</span>
        <span>{t('vs. previous period')}</span>
      </span>
    )
  }
  return (
    <>
      <p className='sr-only'>
        <Trans
          t={t}
          i18nKey={SENTENCE_KEYS[props.range]}
          values={{
            count: formatNumber(current.count, locale),
            spend: formatQuota(current.quota),
          }}
          components={{ num: <span /> }}
        />
      </p>
      <StatCard
        className='console-lens console-metric spend-metric'
        title={t('Spend')}
        value={formatQuota(current.quota)}
        icon={Coins}
        tone='accent-1'
        description={delta(current.quota, previous.quota)}
        sparklineVariant='smooth'
        sparkline={props.buckets.map((bucket) => bucket.quota)}
      />
      <StatCard
        className='console-lens console-metric calls-metric'
        title={t('Calls')}
        value={formatNumber(current.count, locale)}
        icon={Activity}
        tone='accent-2'
        description={delta(current.count, previous.count)}
        sparklineVariant='smooth'
        sparkline={props.buckets.map((bucket) => bucket.count)}
      />
      <StatCard
        className='console-lens console-metric tokens-metric'
        title={t('Total tokens')}
        value={formatCompactNumber(current.tokens, locale)}
        icon={Layers}
        tone='accent-3'
        description={delta(current.tokens, previous.tokens)}
        sparklineVariant='smooth'
        sparkline={props.buckets.map((bucket) => bucket.tokens)}
      />
    </>
  )
}
