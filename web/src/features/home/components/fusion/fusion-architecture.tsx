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
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'

import { useBrandName } from '../../hooks'
import { fusionDelay } from './fusion-delay'

const CODE = {
  cli: `export OPENAI_BASE_URL=https://api.picoapi.com/v1
export OPENAI_API_KEY=$PICOAPI_KEY`,
  typescript: `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://api.picoapi.com/v1",
  apiKey: process.env.PICOAPI_KEY,
});`,
  python: `from openai import OpenAI

client = OpenAI(
    base_url="https://api.picoapi.com/v1",
    api_key=os.environ["PICOAPI_KEY"],
)`,
} as const

type CodeTab = keyof typeof CODE

const CODE_TAB_LABELS: Record<CodeTab, string> = {
  cli: 'CLI',
  typescript: 'TypeScript SDK',
  python: 'Python SDK',
}

export function FusionArchitecture() {
  const { t, i18n } = useTranslation()
  const brandName = useBrandName()
  const { models, groupRatio, isLoading } = usePricingData()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [pane, setPane] = useState<'status' | 'code'>('status')
  const [tab, setTab] = useState<CodeTab>('cli')
  const groupCount = Object.keys(groupRatio).length
  const code = CODE[tab]
  const filename = useMemo(() => {
    if (tab === 'cli') return '~/.zshrc'
    if (tab === 'typescript') return 'client.ts'
    return 'client.py'
  }, [tab])

  return (
    <section className='section band' id='architecture'>
      <div className='wrap arch-grid'>
        <div className='arch-copy reveal'>
          <p className='kicker'>{t('Background and architecture')} · BACKGROUND & ARCHITECTURE</p>
          <h2>{t('One managed entry for the models you already use')}</h2>
          <p className='lead'>
            {t(
              '{{name}} keeps GPT, Claude, Gemini and other models behind one API. Keys, quotas, prices and call records stay in the console.',
              { name: brandName }
            )}
          </p>
          <div className='pipeline-box' aria-label={t('Request path')}>
            <div className='pipeline-step'>
              <div className='pipeline-step-head'>
                <span className='pipeline-icon-frame' aria-hidden='true'>
                  <svg width='16' height='16' viewBox='0 0 18 18'>
                    <rect x='2.2' y='3.2' width='13.6' height='9.2' rx='1.6' fill='none' stroke='#C96442' strokeWidth='1.4' />
                    <circle cx='6.4' cy='7.8' r='1.1' fill='#141414' />
                    <circle cx='11.6' cy='7.8' r='1.1' fill='#141414' />
                    <path d='M6 14.2h6' stroke='#C96442' strokeWidth='1.3' />
                  </svg>
                </span>
                <div className='pipeline-title'>01. {t('Client')}</div>
              </div>
              <div className='pipeline-desc'>{t('Claude Code, Cursor, and OpenAI-compatible clients.')}</div>
            </div>
            <div className='pipeline-connector' aria-hidden='true'>
              <span className='pipeline-connector-line'>
                <span className='pipeline-pulse' />
              </span>
            </div>
            <div className='pipeline-step'>
              <div className='pipeline-step-head'>
                <span className='pipeline-icon-frame' aria-hidden='true'>
                  <svg width='16' height='16' viewBox='0 0 18 18'>
                    <path d='M3 9h12M9 3v12' stroke='#C96442' strokeWidth='1.4' />
                    <circle cx='9' cy='9' r='5.4' fill='none' stroke='#C96442' strokeWidth='1.4' />
                  </svg>
                </span>
                <div className='pipeline-title'>02. {t('PicoAPI gateway')}</div>
              </div>
              <div className='pipeline-desc'>{t('Key checks, model routing, quota and billing.')}</div>
            </div>
            <div className='pipeline-connector' aria-hidden='true'>
              <span className='pipeline-connector-line'>
                <span className='pipeline-pulse pipeline-pulse-delay' />
              </span>
            </div>
            <div className='pipeline-step'>
              <div className='pipeline-step-head'>
                <span className='pipeline-icon-frame' aria-hidden='true'>
                  <svg width='16' height='16' viewBox='0 0 18 18'>
                    <circle cx='5' cy='9' r='2.1' fill='none' stroke='#C96442' strokeWidth='1.3' />
                    <circle cx='13' cy='9' r='2.1' fill='none' stroke='#C96442' strokeWidth='1.3' />
                    <path d='M7.2 9h3.6' stroke='#C96442' strokeWidth='1.3' />
                  </svg>
                </span>
                <div className='pipeline-title'>03. {t('Upstream channels')}</div>
              </div>
              <div className='pipeline-desc'>{t('Requests go to the channels enabled in the console.')}</div>
            </div>
          </div>
        </div>
        <div className='showcase-window reveal-item' style={fusionDelay('.1s')}>
          <div className='win-head'>
            <div className='win-modes' role='tablist' aria-label={t('Window views')}>
              <button
                type='button'
                className={pane === 'status' ? 'win-mode-btn active' : 'win-mode-btn'}
                role='tab'
                aria-selected={pane === 'status'}
                onClick={() => setPane('status')}
              >
                {pane === 'status' ? <span className='win-mode-bg' /> : null}
                <span className='win-mode-inner'>{t('Published catalog')}</span>
              </button>
              <button
                type='button'
                className={pane === 'code' ? 'win-mode-btn active' : 'win-mode-btn'}
                role='tab'
                aria-selected={pane === 'code'}
                onClick={() => setPane('code')}
              >
                {pane === 'code' ? <span className='win-mode-bg' /> : null}
                <span className='win-mode-inner'>{t('Quick setup code')}</span>
              </button>
            </div>
            {pane === 'code' ? (
              <CopyButton value={code} size='sm' variant='ghost' className='win-action-btn'>
                {t('Copy')}
              </CopyButton>
            ) : (
              <span className='win-stamp'>{t('Public figures only')}</span>
            )}
          </div>
          {pane === 'status' ? (
            <div className='uptime-demo-body'>
              <div className='demo-summary-bar'>
                <div className='demo-phase-meta'>
                  <span className='demo-phase-tag'>{t('Live status')}</span>
                  <p className='demo-phase-headline'>
                    {t('Request volume and uptime are not published on this page.')}
                  </p>
                </div>
                <div className='demo-kpi-box'>
                  <span className='demo-kpi-val'>
                    {isLoading ? '—' : formatNumber(models.length, locale)}
                  </span>
                  <span className='demo-kpi-sub'>{t('Published models')}</span>
                </div>
              </div>
              <div className='demo-nodes-grid'>
                <div className='demo-node-card'>
                  <div className='demo-node-top'>
                    <span className='demo-node-code'>{t('Models')}</span>
                    <span className='demo-node-state ok'>{t('From pricing list')}</span>
                  </div>
                  <div className='demo-node-region'>
                    {isLoading ? t('Loading pricing...') : formatNumber(models.length, locale)}
                  </div>
                </div>
                <div className='demo-node-card'>
                  <div className='demo-node-top'>
                    <span className='demo-node-code'>{t('Groups')}</span>
                    <span className='demo-node-state ok'>{t('From pricing list')}</span>
                  </div>
                  <div className='demo-node-region'>
                    {isLoading ? t('Loading pricing...') : formatNumber(groupCount, locale)}
                  </div>
                </div>
                <div className='demo-node-card'>
                  <div className='demo-node-top'>
                    <span className='demo-node-code'>{t('Uptime')}</span>
                    <span className='demo-node-state'>{t('Not published')}</span>
                  </div>
                  <div className='demo-node-region'>{t('Not published')}</div>
                </div>
              </div>
              <div className='demo-trace-box'>
                <div className='demo-trace-head'>
                  <span>{t('What this site currently publishes')}</span>
                  <span>{t('No live request log')}</span>
                </div>
                <p className='pool-empty-panel'>{t('Not published')}</p>
              </div>
            </div>
          ) : (
            <div className='code-view-body'>
              <div className='code-subbar'>
                <div className='code-tabs' role='tablist' aria-label={t('Setup examples')}>
                  {(['cli', 'typescript', 'python'] as const).map((item) => (
                    <button
                      key={item}
                      type='button'
                      className={tab === item ? 'code-tab-btn active' : 'code-tab-btn'}
                      onClick={() => setTab(item)}
                    >
                      {CODE_TAB_LABELS[item]}
                    </button>
                  ))}
                </div>
                <span className='code-filename'>{filename}</span>
              </div>
              <div className='code-filebar'>
                <span>{t('Change the base URL and keep the client you already use.')}</span>
                <span>https://api.picoapi.com/v1</span>
              </div>
              <pre className='code-pre'>{code}</pre>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
