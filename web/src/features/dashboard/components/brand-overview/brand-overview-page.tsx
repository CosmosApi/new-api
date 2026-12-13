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
import { BookOpen, FileText, KeyRound, Sparkles, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { SectionPageLayout } from '@/components/layout'
import {
  CardStaggerContainer,
  CardStaggerItem,
} from '@/components/page-transition'
import { Skeleton } from '@/components/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ROLE } from '@/lib/roles'
import { useAuthStore } from '@/stores/auth-store'

import {
  useOverviewAccount,
  useOverviewKeyUsage,
  useOverviewUsage,
  useRecentCalls,
} from '../../hooks/use-brand-overview-data'
import { useDashboardContentVisibility } from '../../hooks/use-status-data'
import {
  buildActivityMatrix,
  buildModelBreakdown,
  buildSpendTrend,
  estimateRunway,
  summarizeKeyUsage,
  summarizeUsage,
  type OverviewRange,
} from '../../lib/brand-overview'
import { AnnouncementsPanel } from '../overview/announcements-panel'
import { FAQPanel } from '../overview/faq-panel'
import { PerformanceHealthPanel } from '../overview/performance-health-panel'
import { ActivityHeatmap } from './activity-heatmap'
import { GettingStarted } from './getting-started'
import { KeyUsage } from './key-usage'
import { ModelReceipt } from './model-receipt'
import { ModelShare } from './model-share'
import { RecentCalls } from './recent-calls'
import { RunwayCard } from './runway-card'
import { SpendTrend } from './spend-trend'
import { UsageSummaryCard } from './usage-summary'

const RANGE_STORAGE_KEY = 'picoapi:overview:range'
const ONBOARDING_DISMISSED_KEY = 'picoapi:overview:onboarding-dismissed'
const RANGES: readonly OverviewRange[] = ['24h', '7d', '30d']

function readSavedRange(): OverviewRange {
  try {
    const saved = window.localStorage.getItem(RANGE_STORAGE_KEY)
    return RANGES.includes(saved as OverviewRange)
      ? (saved as OverviewRange)
      : '7d'
  } catch {
    return '7d'
  }
}

function readOnboardingDismissed(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDING_DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * PicoAPI overview: the account read as a bill. What was spent, on which
 * models and keys, when, how long the balance lasts, and the latest calls.
 */
export function BrandOverviewPage() {
  const { t } = useTranslation()
  const isAdmin = useAuthStore((s) => (s.auth.user?.role ?? 0) >= ROLE.ADMIN)
  const [range, setRange] = useState<OverviewRange>(readSavedRange)
  const usage = useOverviewUsage()
  const account = useOverviewAccount()
  const balance = account.quota
  const [onboardingDismissed, setOnboardingDismissed] = useState(
    readOnboardingDismissed
  )
  const keyUsage = useOverviewKeyUsage(range)
  const recent = useRecentCalls()
  const visibility = useDashboardContentVisibility()

  const [fallbackNow] = useState(() => Math.floor(Date.now() / 1000))
  const rows = usage.data?.rows
  const now = usage.data?.now ?? fallbackNow
  const derived = useMemo(() => {
    const data = rows ?? []
    return {
      summary: summarizeUsage(data, range, now),
      breakdown: buildModelBreakdown(data, range, now),
      trend: buildSpendTrend(data, range, now),
      runway: estimateRunway(balance, data, now),
      activity: buildActivityMatrix(data, now),
    }
  }, [rows, range, now, balance])
  const keyRows = useMemo(
    () => summarizeKeyUsage(keyUsage.flowRows, keyUsage.keys),
    [keyUsage.flowRows, keyUsage.keys]
  )

  const changeRange = (next: OverviewRange) => {
    setRange(next)
    try {
      window.localStorage.setItem(RANGE_STORAGE_KEY, next)
    } catch {
      // Private mode or full storage: the choice just is not remembered.
    }
  }
  const rangeLabels: Record<OverviewRange, string> = {
    '24h': t('24 hours'),
    '7d': t('7 days'),
    '30d': t('30 days'),
  }
  const showContent = visibility.announcements || visibility.faq

  // Onboarding waits for the account and key list, so it never flashes for
  // an account that is already set up.
  const steps = {
    hasKey: keyUsage.keys.length > 0,
    hasBalance: account.quota > 0 || account.usedQuota > 0,
    hasCalls: account.requestCount > 0,
  }
  // Before the first call every chart below would be empty; show only the
  // onboarding, summary and balance until there is something to read.
  const hasHistory = account.requestCount > 0 || (rows?.length ?? 0) > 0
  const showOnboarding =
    account.loaded &&
    keyUsage.keysLoaded &&
    !onboardingDismissed &&
    !(steps.hasKey && steps.hasBalance && steps.hasCalls)
  const dismissOnboarding = () => {
    setOnboardingDismissed(true)
    try {
      window.localStorage.setItem(ONBOARDING_DISMISSED_KEY, '1')
    } catch {
      // Not remembered across reloads in private mode; fine.
    }
  }

  const quickLaunchItems = [
    {
      to: '/keys' as const,
      icon: KeyRound,
      label: t('API Keys'),
    },
    {
      to: '/wallet' as const,
      icon: Wallet,
      label: t('Wallet'),
    },
    {
      to: '/pricing' as const,
      icon: Sparkles,
      label: t('Model Square'),
    },
    {
      to: '/usage-logs' as const,
      icon: FileText,
      label: t('Usage Logs'),
    },
    {
      to: '/docs' as const,
      icon: BookOpen,
      label: t('Documentation'),
    },
  ]

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>{t('Usage overview')}</SectionPageLayout.Title>
      <SectionPageLayout.Actions>
        <ToggleGroup
          value={[range]}
          onValueChange={(values) => {
            const next = values[0] as OverviewRange | undefined
            if (next && RANGES.includes(next)) changeRange(next)
          }}
          variant='outline'
          size='sm'
          aria-label={t('Time range')}
          className='console-lens console-range'
        >
          {RANGES.map((value) => (
            <ToggleGroupItem key={value} value={value}>
              {rangeLabels[value]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </SectionPageLayout.Actions>
      <SectionPageLayout.Content>
        {usage.isLoading ? (
          <div className='console-overview' aria-busy>
            <div className='console-metrics'>
              {['balance', 'spend', 'calls', 'tokens'].map((name) => (
                <Skeleton key={name} className='h-32 rounded-3xl sm:h-40' />
              ))}
            </div>
            <div className='console-charts'>
              <Skeleton className='h-80 rounded-3xl' />
              <Skeleton className='h-80 rounded-3xl' />
            </div>
          </div>
        ) : (
          <div className='console-overview'>
            <div
              className='console-metrics'
              data-first-use={!hasHistory || undefined}
            >
              <RunwayCard
                compact
                firstUse={!hasHistory}
                balance={balance}
                runway={derived.runway}
                className='console-lens console-metric balance-metric'
              />
              <UsageSummaryCard
                range={range}
                summary={derived.summary}
                buckets={derived.trend}
                firstUse={!hasHistory}
              />
            </div>
            {showOnboarding && (
              <GettingStarted {...steps} onDismiss={dismissOnboarding} />
            )}
            {hasHistory && (
              <div className='console-charts'>
                <SpendTrend
                  key={range}
                  range={range}
                  buckets={derived.trend}
                  totalQuota={derived.summary.current.quota}
                  calls={derived.summary.current.count}
                />
                <ModelShare rows={derived.breakdown} />
              </div>
            )}
            <nav
              aria-label={t('Quick actions')}
              className='console-lens console-dock'
            >
              {quickLaunchItems.map((item) => (
                <Link key={item.to} to={item.to} title={item.label}>
                  <item.icon aria-hidden />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
            {(hasHistory || isAdmin || showContent) && (
              <CardStaggerContainer className='console-reports'>
                {hasHistory && (
                  <>
                    <CardStaggerItem className='lg:col-span-2'>
                      <div id='model-receipt'>
                        <ModelReceipt rows={derived.breakdown} />
                      </div>
                    </CardStaggerItem>
                    <CardStaggerItem className='lg:col-span-2'>
                      <div className='grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'>
                        <ActivityHeatmap matrix={derived.activity} now={now} />
                        <KeyUsage
                          rows={keyRows}
                          loading={keyUsage.loading}
                          now={now}
                        />
                      </div>
                    </CardStaggerItem>
                    <CardStaggerItem className='lg:col-span-2'>
                      <RecentCalls
                        logs={recent.data ?? []}
                        loading={recent.isLoading}
                      />
                    </CardStaggerItem>
                  </>
                )}
                {showContent && (
                  <CardStaggerItem className='lg:col-span-2'>
                    <div className='grid gap-4 lg:grid-cols-2'>
                      {visibility.announcements && <AnnouncementsPanel />}
                      {visibility.faq && <FAQPanel />}
                    </div>
                  </CardStaggerItem>
                )}
                {isAdmin && (
                  <CardStaggerItem className='lg:col-span-2'>
                    <PerformanceHealthPanel />
                  </CardStaggerItem>
                )}
              </CardStaggerContainer>
            )}
          </div>
        )}
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
