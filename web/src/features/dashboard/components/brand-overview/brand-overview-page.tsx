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
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  KeyRound,
  Sparkles,
  Wallet,
} from 'lucide-react'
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
      accent: 'text-primary bg-primary/10 border-primary/20',
    },
    {
      to: '/wallet' as const,
      icon: Wallet,
      label: t('Wallet'),
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      to: '/pricing' as const,
      icon: Sparkles,
      label: t('Model Square'),
      accent: 'text-[var(--pico-cyan)] bg-[var(--pico-cyan)]/10 border-[var(--pico-cyan)]/20',
    },
    {
      to: '/usage-logs/common' as const,
      icon: FileText,
      label: t('Usage Logs'),
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    {
      to: '/docs' as const,
      icon: BookOpen,
      label: t('Documentation'),
      accent: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20',
    },
  ]

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>{t('Overview')}</SectionPageLayout.Title>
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
          className='bg-card/80 rounded-xl'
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
          <div className='grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]'>
            <Skeleton className='h-16 rounded-2xl lg:col-span-2' />
            <Skeleton className='h-44 rounded-2xl' />
            <Skeleton className='h-44 rounded-2xl' />
            <Skeleton className='h-72 rounded-2xl lg:col-span-2' />
          </div>
        ) : (
          <CardStaggerContainer className='grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]'>
            {/* Vercel / Linear style quick-launch bento bar */}
            <CardStaggerItem className='lg:col-span-2'>
              <nav
                aria-label={t('Quick actions')}
                className='grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5'
              >
                {quickLaunchItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onPointerMove={(event) => {
                        const rect = event.currentTarget.getBoundingClientRect()
                        event.currentTarget.style.setProperty(
                          '--spot-x',
                          `${event.clientX - rect.left}px`
                        )
                        event.currentTarget.style.setProperty(
                          '--spot-y',
                          `${event.clientY - rect.top}px`
                        )
                      }}
                      className='pico-quick-tile pico-spotlight-interactive group flex items-center justify-between gap-2.5 px-3.5 py-3'
                    >
                      <span className='flex min-w-0 items-center gap-2.5'>
                        <span
                          className={`flex size-8 shrink-0 items-center justify-center rounded-xl border ${item.accent}`}
                        >
                          <Icon aria-hidden='true' className='size-4' />
                        </span>
                        <span className='truncate text-sm font-medium'>
                          {item.label}
                        </span>
                      </span>
                      <ArrowUpRight
                        aria-hidden='true'
                        className='text-muted-foreground/60 group-hover:text-foreground size-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                      />
                    </Link>
                  )
                })}
              </nav>
            </CardStaggerItem>
            {showOnboarding && (
              <CardStaggerItem className='lg:col-span-2'>
                <GettingStarted {...steps} onDismiss={dismissOnboarding} />
              </CardStaggerItem>
            )}
            <CardStaggerItem>
              <UsageSummaryCard
                range={range}
                summary={derived.summary}
                hideCallToAction={showOnboarding}
                className='h-full'
              />
            </CardStaggerItem>
            <CardStaggerItem>
              <RunwayCard
                balance={balance}
                runway={derived.runway}
                className='h-full'
              />
            </CardStaggerItem>
            {hasHistory && (
              <>
                <CardStaggerItem className='lg:col-span-2'>
                  <SpendTrend
                    range={range}
                    buckets={derived.trend}
                    totalQuota={derived.summary.current.quota}
                  />
                </CardStaggerItem>
                <CardStaggerItem className='lg:col-span-2'>
                  <ModelReceipt rows={derived.breakdown} />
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
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
