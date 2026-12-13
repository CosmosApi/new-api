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
import { Link } from '@tanstack/react-router'
import {
  ArrowUpRight,
  Check,
  KeyRound,
  Send,
  Terminal,
  Wallet,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { useBrandName } from '@/features/home/hooks'
import { useStatus } from '@/hooks/use-status'
import { getUserModels } from '@/lib/api'
import { cn } from '@/lib/utils'

import { OverviewCard } from './overview-card'

interface GettingStartedProps {
  hasKey: boolean
  hasBalance: boolean
  hasCalls: boolean
  onDismiss: () => void
  className?: string
}

/**
 * Three steps for a new account. Shown until every step is done or the
 * visitor dismisses it; the request snippet uses this site's address and a
 * model the account can actually call.
 */
export function GettingStarted(props: GettingStartedProps) {
  const { t } = useTranslation()
  const brandName = useBrandName()
  const { status } = useStatus()
  const models = useQuery({
    queryKey: ['dashboard', 'brand-overview', 'user-models'],
    queryFn: async () => (await getUserModels()).data ?? [],
    staleTime: 5 * 60 * 1000,
  })

  const address =
    typeof status?.server_address === 'string' && status.server_address.trim()
      ? status.server_address.trim()
      : window.location.origin
  const baseUrl = `${address.replace(/\/+$/, '')}/v1`
  const model = models.data?.[0] ?? 'MODEL_NAME'
  const lines = [
    `curl ${baseUrl}/chat/completions \\`,
    '  -H "Content-Type: application/json" \\',
    '  -H "Authorization: Bearer $API_KEY" \\',
    `  -d '{"model": ${JSON.stringify(model)},`,
    `       "messages": [{"role": "user", "content": "Hello"}]}'`,
  ]
  const snippet = lines.join('\n')

  const steps = [
    {
      id: 'key',
      icon: KeyRound,
      done: props.hasKey,
      title: t('Create an API key'),
      desc: t('One key per project makes spend easy to tell apart.'),
      action: { label: t('Create API Key'), to: '/keys' as const },
    },
    {
      id: 'balance',
      icon: Wallet,
      done: props.hasBalance,
      title: t('Top up your balance'),
      desc: t('Calls are billed per token from your balance.'),
      action: { label: t('Top up'), to: '/wallet' as const },
    },
    {
      id: 'call',
      icon: Send,
      done: props.hasCalls,
      title: t('Send your first request'),
      desc: t('Use the sample request with your API key.'),
      action: { label: t('Documentation'), to: '/docs' as const },
    },
  ]

  const completed = steps.filter((step) => step.done).length
  const next = steps.find((step) => !step.done)

  return (
    <OverviewCard
      title={t('Get started with {{name}}', { name: brandName })}
      actions={
        <>
          <span className='setup-progress'>
            {t('{{done}} of 3 steps done', { done: completed })}
            <span aria-hidden>
              {steps.map((step, index) => (
                <i key={step.id} data-filled={index < completed || undefined} />
              ))}
            </span>
          </span>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label={t('Dismiss')}
            onClick={props.onDismiss}
          >
            <X />
          </Button>
        </>
      }
      className={cn('console-lens console-setup', props.className)}
      bodyClassName='setup-body'
    >
      <ol className='setup-steps'>
        {steps.map((step) => (
          <li
            key={step.id}
            aria-current={next === step ? 'step' : undefined}
            data-done={step.done || undefined}
          >
            <span className='setup-icon'>
              {step.done ? <Check aria-hidden /> : <step.icon aria-hidden />}
            </span>
            <div>
              <h4>
                {step.title}
                {step.done && <span className='sr-only'> ({t('Done')})</span>}
              </h4>
              <p>{step.desc}</p>
            </div>
            {!step.done && (
              <Button
                variant={next === step ? 'default' : 'ghost'}
                size='sm'
                render={<Link to={step.action.to} />}
                aria-label={step.action.label}
              >
                <span>
                  {step.id === 'key' ? t('Create') : step.action.label}
                </span>
                <ArrowUpRight aria-hidden />
              </Button>
            )}
          </li>
        ))}
      </ol>
      <div className='setup-sample'>
        <div className='setup-url'>
          <span>{t('Base URL')}</span>
          <code>{baseUrl}</code>
          <CopyButton value={baseUrl} size='sm' tooltip={t('Copy base URL')} />
        </div>
        <div className='setup-terminal'>
          <div>
            <Terminal aria-hidden className='size-4' />
            <span>{t('Request example')}</span>
            <CopyButton value={snippet} size='sm' tooltip={t('Copy code')} />
          </div>
          <pre>
            <code>
              {lines.map((line, index) => (
                <span key={line}>
                  <b>{line.slice(0, 4)}</b>
                  {line.slice(4)}
                  {index < lines.length - 1 && '\n'}
                </span>
              ))}
            </code>
          </pre>
        </div>
      </div>
    </OverviewCard>
  )
}
