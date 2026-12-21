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
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { fusionDelay } from './fusion-delay'

const DAYS = [28, 42, 36, 51, 47, 62, 40, 55, 70, 48, 66, 58, 44, 73, 61, 39, 52, 68, 57, 46, 64, 50]

export function FusionCost() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<'month' | 'model' | 'member'>('month')

  return (
    <section className='section band' id='cost'>
      <div className='wrap gov-split'>
        <div className='gov-copy-col reveal'>
          <div className='gov-copy-top'>
            <p className='kicker'>{t('Usage and billing')} · COST & STABILITY</p>
            <h2 className='gov-heading'>{t('See where each call is charged')}</h2>
            <p className='gov-prose'>
              {t(
                'Usage logs keep the model, tokens and cost of each call. Keys can carry their own quota, so one team does not spend another team’s balance.'
              )}
            </p>
            <div className='gov-meta-list'>
              <span>{t('Check charges by model in the console')}</span>
              <span>{t('Give each key its own quota and expiry')}</span>
              <span>{t('Uptime is not published on this page')}</span>
            </div>
          </div>
          <div className='gov-bottom-links'>
            <a className='gov-action-link' href='#setup'>
              <span>{t('Open setup steps')}</span>
              <span className='gov-action-arrow' aria-hidden='true'>
                →
              </span>
            </a>
            <a className='gov-secondary-link' href='/pricing'>
              {t('View Pricing')}
            </a>
          </div>
        </div>
        <div className='gov-dashed-divider' aria-hidden='true' />
        <div className='gov-visual-col reveal-item' style={fusionDelay('.08s')}>
          <div className='gov-canvas-frame'>
            <div className='gov-white-card uq-card'>
              <div className='gov-card-head'>
                <h3 className='gov-card-title'>{t('Token usage')}</h3>
                <div className='gov-segmented' role='tablist' aria-label={t('Usage views')}>
                  {(
                    [
                      ['month', t('This month')],
                      ['model', t('By model')],
                      ['member', t('By member')],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type='button'
                      className={tab === id ? 'gov-seg-btn active' : 'gov-seg-btn'}
                      role='tab'
                      aria-selected={tab === id}
                      onClick={() => setTab(id)}
                    >
                      {tab === id ? <span className='gov-seg-bg' /> : null}
                      <span className='gov-seg-label'>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className='uq-body'>
                {tab === 'month' ? (
                  <div className='uq-month'>
                    <div className='uq-month-top'>
                      <div>
                        <span className='uq-month-label'>{t('Illustration only')}</span>
                        <span className='uq-month-total'>—</span>
                      </div>
                      <div className='uq-budget'>
                        <span>{t('Quota stays on the key')}</span>
                        <i>
                          <b style={{ transform: 'scaleX(.62)' }} />
                        </i>
                      </div>
                    </div>
                    <div className='uq-days'>
                      {DAYS.map((height, index) => {
                        const day = String(index + 1).padStart(2, '0')
                        return (
                          <span key={day} className={index === 12 ? 'uq-day on' : 'uq-day'}>
                            <i style={{ height: `${height}%` }} />
                          </span>
                        )
                      })}
                    </div>
                    <div className='uq-days-axis'>
                      <span>01</span>
                      <span>22</span>
                    </div>
                  </div>
                ) : (
                  <div className='uq-rows'>
                    {(tab === 'model'
                      ? ['gpt-4o', 'claude-sonnet', 'gemini']
                      : [t('Owner'), t('Developer'), t('Viewer')]
                    ).map((name, index) => (
                      <div key={name} className={index === 0 ? 'uq-row on' : 'uq-row'}>
                        <span className='uq-row-label'>
                          <span className='uq-row-name'>{name}</span>
                        </span>
                        <span className='uq-row-bar'>
                          <i>
                            <b
                              className={index === 0 ? 'tone-spot' : 'tone-muted'}
                              style={{ transform: `scaleX(${0.8 - index * 0.22})` }}
                            />
                          </i>
                        </span>
                        <span className='uq-row-value'>—</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className='gov-card-foot tabular-nums'>
                <span className='gov-card-foot-main'>{t('Illustration only')}</span>
                <span className='gov-card-foot-note'>{t('Not a live bill')}</span>
              </div>
            </div>
            <p className='demo-note'>{t('The usage card is a layout demo, not live account data.')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
