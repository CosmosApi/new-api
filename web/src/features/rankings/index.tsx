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
import { useNavigate, useSearch } from '@tanstack/react-router'
import {
  Activity,
  ArrowUpRight,
  Layers3,
  Sparkles,
  UsersRound,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { PublicLayout } from '@/components/layout'
import { PublicFusionFooter } from '@/components/layout/components/public-fusion-footer'
import { PageTransition } from '@/components/page-transition'
import { Skeleton } from '@/components/ui/skeleton'
import { usePublicLanguage } from '@/hooks/use-public-language'

import {
  MarketShareSection,
  ModelsSection,
  PulseSection,
  RankingsHero,
} from './components'
import { useRankings } from './hooks/use-rankings'
import { formatShare, formatTokens } from './lib/format'
import type { RankingPeriod, RankingsSnapshot } from './types'

const VALID_PERIODS = new Set<RankingPeriod>(['today', 'week', 'month', 'year'])

export function Rankings() {
  const { t } = useTranslation()
  const search = useSearch({ from: '/rankings/' })
  const navigate = useNavigate()

  const period: RankingPeriod = VALID_PERIODS.has(
    search.period as RankingPeriod
  )
    ? (search.period as RankingPeriod)
    : 'week'

  const rankingsQuery = useRankings(period)
  const data = rankingsQuery.data?.data
  const snapshot = data && {
    ...data,
    models: data.models ?? [],
    vendors: data.vendors ?? [],
    top_movers: data.top_movers ?? [],
    top_droppers: data.top_droppers ?? [],
  }

  const handlePeriodChange = (next: RankingPeriod) => {
    navigate({
      to: '/rankings',
      search: (prev) => ({ ...prev, period: next }),
    })
  }

  return (
    <PublicLayout showMainContainer={false}>
      <PageTransition
        appearance='public'
        id='top'
        className='pico-rebuild-rankings pico-fusion-public relative mx-auto w-full max-w-[1320px] space-y-8 px-4 pt-20 pb-14 sm:px-6 sm:pt-24 xl:px-8'
      >
        <RankingsHero period={period} onPeriodChange={handlePeriodChange} />

        {rankingsQuery.isLoading && <RankingsLoading />}
        {!rankingsQuery.isLoading && !snapshot && (
          <RankingsError
            message={
              rankingsQuery.error instanceof Error
                ? rankingsQuery.error.message
                : t('Unable to load rankings data')
            }
          />
        )}
        {!rankingsQuery.isLoading && snapshot && isRankingsEmpty(snapshot) && (
          <div className='pico-public-empty'>
            <h2>{t('No usage data yet')}</h2>
            <p>
              {t(
                'Rankings will appear here once models start receiving traffic.'
              )}
            </p>
          </div>
        )}
        {!rankingsQuery.isLoading && snapshot && !isRankingsEmpty(snapshot) && (
          <>
            <RankingOverview snapshot={snapshot} />
            <RankingHighlights snapshot={snapshot} />
            <div className='rankings-primary-panel'>
              <ModelsSection
                history={snapshot.models_history}
                hourlyBuckets={snapshot.hourly_buckets}
                rows={snapshot.models}
                period={period}
              />
            </div>
            <div className='rankings-secondary-panel'>
              <MarketShareSection
                history={snapshot.vendor_share_history}
                hourlyBuckets={snapshot.hourly_buckets}
                rows={snapshot.vendors}
                period={period}
              />
            </div>
            <PulseSection
              movers={snapshot.top_movers}
              droppers={snapshot.top_droppers}
            />
          </>
        )}
      </PageTransition>
      <PublicFusionFooter />
    </PublicLayout>
  )
}

function RankingOverview({ snapshot }: { snapshot: RankingsSnapshot }) {
  const zh = usePublicLanguage() === 'zh'
  const totalTokens = snapshot.models.reduce(
    (sum, row) => sum + row.total_tokens,
    0
  )
  const averageGrowth = snapshot.models.length
    ? snapshot.models.reduce((sum, row) => sum + row.growth_pct, 0) /
      snapshot.models.length
    : 0
  const cards = [
    {
      label: zh ? '总 Token 用量' : 'Routed tokens',
      value: formatTokens(totalTokens),
      note: zh ? '覆盖当前活跃模型' : 'Across active models',
      icon: Layers3,
      tone: 'terracotta',
    },
    {
      label: zh ? '活跃模型' : 'Active models',
      value: snapshot.models.length.toLocaleString(),
      note: zh ? '正在接收调用' : 'Receiving traffic',
      icon: Activity,
      tone: 'sage',
    },
    {
      label: zh ? '活跃供应商' : 'Active vendors',
      value: snapshot.vendors.length.toLocaleString(),
      note: zh ? '已有路由用量' : 'With routed usage',
      icon: UsersRound,
      tone: 'blue',
    },
    {
      label: zh ? '平均增长率' : 'Average growth',
      value: `${averageGrowth >= 0 ? '+' : ''}${averageGrowth.toFixed(1)}%`,
      note: zh ? '相较上一周期' : 'Compared with prior period',
      icon: ArrowUpRight,
      tone: 'gold',
    },
  ] as const

  return (
    <section
      className='rankings-overview'
      aria-label={zh ? '排行概览' : 'Ranking overview'}
    >
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            className={`rankings-stat rankings-stat-${card.tone}`}
            key={card.label}
          >
            <div className='rankings-stat-head'>
              <span>{card.label}</span>
              <Icon aria-hidden='true' />
            </div>
            <strong>{card.value}</strong>
            <small>{card.note}</small>
          </div>
        )
      })}
    </section>
  )
}

function RankingHighlights({ snapshot }: { snapshot: RankingsSnapshot }) {
  const zh = usePublicLanguage() === 'zh'
  const emptyLabel = zh ? '暂无数据' : 'No data'
  const topModel = snapshot.models[0]
  const topVendor = snapshot.vendors[0]
  const fastest = snapshot.top_movers[0]
  const items = [
    {
      label: zh ? '当前领先模型' : 'Leading model',
      value: topModel?.model_name ?? '—',
      meta: topModel
        ? `${formatShare(topModel.share)} ${zh ? '的路由 Token' : 'of routed tokens'}`
        : emptyLabel,
      accent: 'terracotta',
    },
    {
      label: zh ? '涨幅最高模型' : 'Fastest riser',
      value: fastest?.model_name ?? '—',
      meta: fastest
        ? `+${fastest.growth_pct.toFixed(1)}% ${zh ? 'Token 增长' : 'token growth'}`
        : emptyLabel,
      accent: 'sage',
    },
    {
      label: zh ? '领先供应商' : 'Leading vendor',
      value: topVendor?.vendor ?? '—',
      meta: topVendor
        ? `${topVendor.models_count} ${zh ? '个活跃模型' : 'active models'}`
        : emptyLabel,
      accent: 'blue',
    },
  ] as const

  return (
    <section
      className='rankings-highlights'
      aria-label={zh ? '排行速览' : 'Ranking highlights'}
    >
      <div className='rankings-section-label'>
        <Sparkles aria-hidden='true' />
        <span>{zh ? '排行速览' : 'Quick read'}</span>
      </div>
      <div className='rankings-highlight-list'>
        {items.map((item) => (
          <article
            className={`rankings-highlight rankings-highlight-${item.accent}`}
            key={item.label}
          >
            <small>{item.label}</small>
            <strong>{item.value}</strong>
            <span>{item.meta}</span>
          </article>
        ))}
      </div>
    </section>
  )
}

function isRankingsEmpty(snapshot: {
  models?: unknown[]
  vendors?: unknown[]
}) {
  return (
    (snapshot.models?.length ?? 0) === 0 &&
    (snapshot.vendors?.length ?? 0) === 0
  )
}

function RankingsLoading() {
  return (
    <div className='space-y-6'>
      <Skeleton className='h-[160px] w-full rounded-xl' />
      <Skeleton className='h-[420px] w-full rounded-xl' />
      <Skeleton className='h-[360px] w-full rounded-xl' />
      <Skeleton className='h-[180px] w-full rounded-xl' />
    </div>
  )
}

function RankingsError(props: { message: string }) {
  const { t } = useTranslation()
  return (
    <div className='pico-public-empty'>
      <h2>{t('Unable to load rankings')}</h2>
      <p>{props.message}</p>
    </div>
  )
}
