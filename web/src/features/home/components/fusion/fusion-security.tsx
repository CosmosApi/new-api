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
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { fusionDelay } from './fusion-delay'

const LAYERS = [
  {
    name: 'Quota',
    title: 'Each key can have its own quota',
    body: 'Set a quota on a key so one client cannot spend the whole account.',
    tags: ['Quota', 'Expiry'],
  },
  {
    name: 'Models',
    title: 'Limit which models a key can call',
    body: 'A key can carry an allow list. A request for another model is refused.',
    tags: ['Allow list'],
  },
  {
    name: 'Network',
    title: 'Restrict a key to allowed IPs',
    body: 'When an allow list is set, calls from other addresses are refused.',
    tags: ['IP allow list'],
  },
  {
    name: 'Expiry',
    title: 'Give a key an expiry time',
    body: 'An expired key stops working without changing the rest of the account.',
    tags: ['Expiry'],
  },
  {
    name: 'Revoke',
    title: 'Revoke a key and the next request is refused',
    body: 'Disable or delete a key in the console when it should no longer be used.',
    tags: ['Revoke'],
  },
  {
    name: 'Records',
    title: 'The receipt, not the conversation',
    body: 'Usage logs keep the model, tokens and cost of each call.',
    tags: ['Usage logs'],
  },
] as const

const DRILL = [
  { time: '00:00', tone: 'bad', title: 'A key is pasted into a public repo', body: 'The illustration starts when a key leaves the console.' },
  { time: '00:20', tone: 'scan', title: 'The owner finds the leak', body: 'The key is identified in the console.' },
  { time: '00:35', tone: 'ok', title: 'The key is revoked', body: 'The next request with that key is refused.' },
  { time: '00:50', tone: 'ok', title: 'A replacement key is issued', body: 'The new key can carry its own quota and model list.' },
] as const

export function FusionSecurity() {
  const { t } = useTranslation()
  const [layer, setLayer] = useState(0)
  const [drillCount, setDrillCount] = useState<number>(DRILL.length)
  const current = LAYERS[layer]

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const id = window.setInterval(() => {
      setLayer((value) => (value + 1) % LAYERS.length)
    }, 3200)
    return () => window.clearInterval(id)
  }, [])

  const replay = () => {
    setDrillCount(0)
    DRILL.forEach((_, index) => {
      window.setTimeout(() => setDrillCount(index + 1), 500 * (index + 1))
    })
  }

  return (
    <section className='section band' id='security'>
      <div className='wrap'>
        <div className='sec-header reveal'>
          <div>
            <p className='kicker'>{t('Security')} · ENTERPRISE-GRADE SECURITY</p>
            <h2>{t('Guardrails you can check for yourself')}</h2>
            <p className='lead'>
              {t('Nothing here asks for blind trust. Every key, call and charge leaves a record you can read.')}
            </p>
          </div>
          <div className='sec-header-actions'>
            <a className='sec-btn-primary' href='#setup'>
              {t('View setup steps')}
            </a>
            <a className='sec-btn-link' href='/docs'>
              {t('Documentation')} →
            </a>
          </div>
        </div>
        <div className='sec-main'>
          <div className='sec-layers reveal-item' style={fusionDelay('.04s')}>
            <div className='sec-layers-top'>
              <span>{t('Key controls')}</span>
              <span className='sec-layers-state'>{t('Auto demo · click to switch')}</span>
            </div>
            <div className='sec-rings' role='group' aria-label={t('Key controls')}>
              {LAYERS.map((item, index) => (
                <button
                  key={item.name}
                  type='button'
                  className={[
                    'sec-ring',
                    index === LAYERS.length - 1 ? 'core' : '',
                    index === layer ? 'on' : '',
                    index < layer ? 'passed' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-label={`${t(item.name)} 0${index + 1}`}
                  onClick={() => setLayer(index)}
                >
                  <span className='sec-ring-head'>
                    <span className='sec-ring-label'>
                      {t(item.name)}
                      <em>0{index + 1}</em>
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <div className='sec-layer-detail'>
              <div className='sec-layer-copy in'>
                <span className='sec-layer-step'>{t(current.name)}</span>
                <h3>{t(current.title)}</h3>
                <p>{t(current.body)}</p>
                <div className='sec-tags'>
                  {current.tags.map((tag) => (
                    <span key={tag}>{t(tag)}</span>
                  ))}
                </div>
              </div>
              <div className='sec-layer-nav'>
                <div className='sec-layer-dots' role='tablist' aria-label={t('Choose a control')}>
                  {LAYERS.map((item, index) => (
                    <button
                      key={item.name}
                      type='button'
                      className={index === layer ? 'on' : ''}
                      onClick={() => setLayer(index)}
                    >
                      <span>{t(item.name)}</span>
                    </button>
                  ))}
                </div>
                <div className='sec-layer-arrows'>
                  <button type='button' aria-label={t('Previous')} onClick={() => setLayer((layer + LAYERS.length - 1) % LAYERS.length)}>
                    ‹
                  </button>
                  <span>
                    {layer + 1} / {LAYERS.length}
                  </span>
                  <button type='button' aria-label={t('Next')} onClick={() => setLayer((layer + 1) % LAYERS.length)}>
                    ›
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className='sec-drill reveal-item' style={fusionDelay('.1s')}>
            <div className='sec-drill-head'>
              <span className='sec-drill-title'>
                <i />
                {t('If a key leaks')}
              </span>
              <button type='button' className='sec-drill-replay' onClick={replay}>
                {t('Replay')}
              </button>
            </div>
            <ol className='sec-drill-list'>
              {DRILL.map((item, index) => (
                <li key={item.time} className={`${item.tone}${index < drillCount ? ' in' : ''}`}>
                  <span className='sec-drill-time'>{item.time}</span>
                  <span className='sec-drill-dot'>{item.tone === 'ok' ? '✓' : '!'}</span>
                  <div>
                    <b>{t(item.title)}</b>
                    <span>{t(item.body)}</span>
                  </div>
                </li>
              ))}
            </ol>
            <div className='sec-drill-foot in'>
              <div>
                <b>{t('Revoke')}</b>
                <span>{t('The next request is refused')}</span>
              </div>
              <div>
                <b>{t('Quota')}</b>
                <span>{t('A replacement key can have its own limit')}</span>
              </div>
              <div>
                <b>{t('Illustration only')}</b>
                <span>{t('This timeline is a demo')}</span>
              </div>
            </div>
          </div>
        </div>
        <div className='sec-subhead reveal'>
          <h3>{t('Account controls')}</h3>
          <p>{t('Who can call, how much they can spend, and what a log shows.')}</p>
        </div>
        <div className='sec-mgmt'>
          <article className='sec-mgmt-card reveal-item'>
            <h3>{t('Scoped keys')}</h3>
            <p>{t('Give each key its own quota, expiry, model list and allowed IPs.')}</p>
          </article>
          <article className='sec-mgmt-card reveal-item' style={fusionDelay('.06s')}>
            <h3>{t('One wallet, one owner')}</h3>
            <p>{t("Every key draws only from its own account's balance, so one team's usage never touches another's.")}</p>
          </article>
          <article className='sec-mgmt-card reveal-item' style={fusionDelay('.12s')}>
            <h3>{t('Usage records')}</h3>
            <p>{t('Usage logs show the model, tokens and cost of a request, so a charge can be checked.')}</p>
          </article>
        </div>
        <div className='sec-commit reveal'>
          <div>
            <b>—</b>
            <span>{t('Uptime')}</span>
            <em>{t('Not published')}</em>
          </div>
          <div>
            <b>{t('Keys')}</b>
            <span>{t('Scoped keys, instant revoke')}</span>
            <em>{t('Quota, expiry, models and IPs')}</em>
          </div>
          <div>
            <b>{t('Logs')}</b>
            <span>{t('The receipt, not the conversation')}</span>
            <em>{t('Model, tokens and cost')}</em>
          </div>
          <div>
            <b>{t('Billing')}</b>
            <span>{t('One wallet, one owner')}</span>
            <em>{t('Each key draws from its own account')}</em>
          </div>
        </div>
      </div>
    </section>
  )
}
