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
import { useQuery } from '@tanstack/react-query'
import { ChevronDown } from 'lucide-react'
import { memo, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { getPerfMetricsSummary } from '@/features/performance-metrics/api'
import { useMediaQuery } from '@/hooks'
import { requireServerSuccess } from '@/lib/server-error-message'

import { DEFAULT_TOKEN_UNIT } from '../constants'
import type { GroupOption } from '../lib/catalog'
import type { PricingModel, TokenUnit } from '../types'
import { ModelCard } from './model-card'
import type { ModelPerfBadgeData } from './model-perf-badge'

export interface ModelCardGridProps {
  models: PricingModel[]
  onModelClick: (modelName: string) => void
  priceRate?: number
  usdExchangeRate?: number
  tokenUnit?: TokenUnit
  showRechargePrice?: boolean
  selectedGroup?: string
  filterKey?: string
  grid?: boolean
  options?: Map<string, GroupOption[]>
  choices?: Record<string, string>
  onChoose?: (modelName: string, group: string) => void
}

export const ModelCardGrid = memo(function ModelCardGrid(
  props: ModelCardGridProps
) {
  const narrow = useMediaQuery('(max-width: 505px)')
  const pageSize = narrow ? 6 : 12
  return (
    <CardPage
      key={JSON.stringify([props.filterKey, pageSize])}
      {...props}
      pageSize={pageSize}
    />
  )
})

function CardPage(props: ModelCardGridProps & { pageSize: number }) {
  const { t } = useTranslation()
  const list = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(1)
  const { pageSize } = props
  const tokenUnit = props.tokenUnit ?? DEFAULT_TOKEN_UNIT
  const totalPages = Math.max(1, Math.ceil(props.models.length / pageSize))
  const currentPage = Math.min(page, totalPages)

  const pagedModels = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return props.models.slice(start, start + pageSize)
  }, [currentPage, pageSize, props.models])
  const recentModels = pagedModels.map((model) => model.model_name || '')
  const perfQuery = useQuery({
    queryKey: ['perf-metrics-summary', 24, recentModels],
    queryFn: async () =>
      requireServerSuccess(await getPerfMetricsSummary(24, recentModels)),
    enabled: recentModels.length > 0,
    staleTime: 60 * 1000,
    retry: false,
  })

  const perfMap = useMemo(() => {
    const map = new Map<string, ModelPerfBadgeData>()
    for (const model of perfQuery.data?.data?.models ?? []) {
      map.set(model.model_name, {
        ...model,
        window_start: perfQuery.data?.data.window_start,
        window_end: perfQuery.data?.data.window_end,
      })
    }
    for (const [name, series] of Object.entries(
      perfQuery.data?.data?.recent_success_series ?? {}
    )) {
      map.set(name, {
        avg_latency_ms: Number.NaN,
        avg_tps: Number.NaN,
        success_rate: Number.NaN,
        ...map.get(name),
        recent_success_series: series,
      })
    }
    return map
  }, [perfQuery.data])

  if (props.models.length === 0) {
    return null
  }

  const count = Math.min(pageSize === 6 ? 3 : 5, totalPages)
  const first = Math.max(
    1,
    Math.min(totalPages - count + 1, currentPage - Math.floor(count / 2))
  )
  function go(next: number) {
    setPage(next)
    if (list.current && list.current.getBoundingClientRect().top < 0) {
      list.current.scrollIntoView({ block: 'start' })
    }
  }
  return (
    <>
      <div
        ref={list}
        key={String(props.grid)}
        className={`m-cardgrid cv-changed ${props.grid ? 'cv-grid' : 'cv-list'}`}
      >
        {pagedModels.map((model) => (
          <ModelCard
            key={model.id ?? model.model_name}
            model={model}
            tokenUnit={tokenUnit}
            priceRate={props.priceRate}
            usdExchangeRate={props.usdExchangeRate}
            showRechargePrice={props.showRechargePrice}
            selectedGroup={props.selectedGroup}
            options={props.options?.get(model.model_name)}
            choice={props.choices?.[model.model_name]}
            onChoose={props.onChoose}
            perf={perfMap.get(model.model_name || '')}
            onClick={props.onModelClick}
          />
        ))}
      </div>

      <nav className='pw-pages' aria-label={t('Pagination')}>
        <span>{t('Prices include the group multiplier.')}</span>
        {totalPages > 1 && (
          <div>
            <Button
              variant='ghost'
              className='pw-prev'
              disabled={currentPage === 1}
              onClick={() => go(currentPage - 1)}
              aria-label={t('Previous page')}
            >
              <ChevronDown size={14} />
            </Button>
            {Array.from({ length: count }, (_, j) => j + first).map((n) => (
              <Button
                variant='ghost'
                key={n}
                aria-current={currentPage === n ? 'page' : undefined}
                onClick={() => go(n)}
              >
                {n}
              </Button>
            ))}
            <Button
              variant='ghost'
              className='pw-next'
              disabled={currentPage >= totalPages}
              onClick={() => go(currentPage + 1)}
              aria-label={t('Next page')}
            >
              <ChevronDown size={14} />
            </Button>
          </div>
        )}
      </nav>
    </>
  )
}
