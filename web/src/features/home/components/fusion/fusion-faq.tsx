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

import { fusionDelay } from './fusion-delay'

const ITEMS = [
  {
    cat: 'why',
    q: 'How is PicoAPI different from calling the official API directly?',
    a: 'You call this site with a PicoAPI key. The gateway forwards the request to an enabled upstream channel, then records usage and charges the account.',
  },
  {
    cat: 'stability',
    q: 'What if a model is temporarily unavailable?',
    a: 'Check the pricing page and the console for the models currently enabled. A request fails if no enabled channel can serve that model.',
  },
  {
    cat: 'why',
    q: 'Do Claude Code, Cursor or an SDK need code changes?',
    a: 'Usually you only change the base URL and the API key. Keep the client you already use.',
  },
  {
    cat: 'stability',
    q: 'Can a key limit quota and allowed models?',
    a: 'Yes. Each key can have its own quota, expiry and model list, and it can be revoked.',
  },
  {
    cat: 'billing',
    q: 'Where do I see prices, and how does the group ratio change the charge?',
    a: 'The pricing page lists model prices. A group ratio multiplies that model price for keys in that group.',
  },
  {
    cat: 'billing',
    q: 'What does a usage log show?',
    a: 'Usage logs show the model, tokens and cost of a request, so a charge can be checked.',
  },
] as const

export function FusionFaq() {
  const { t } = useTranslation()
  const [cat, setCat] = useState<'all' | 'why' | 'stability' | 'billing'>('all')
  const [open, setOpen] = useState(0)
  const items = useMemo(
    () => ITEMS.filter((item) => cat === 'all' || item.cat === cat),
    [cat]
  )

  return (
    <section className='section band' id='faq'>
      <div className='wrap faq-layout'>
        <div className='reveal'>
          <p className='kicker'>{t('FAQ')} · FREQUENTLY ASKED</p>
          <h2>{t('Questions before the first call')}</h2>
          <p className='lead'>{t('These answers describe the gateway, keys, prices and logs on this site.')}</p>
          <div className='faq-filter-group' role='tablist' aria-label={t('FAQ categories')}>
            {(
              [
                ['all', t('All questions')],
                ['why', t('Why this gateway')],
                ['stability', t('Keys and availability')],
                ['billing', t('Billing and setup')],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type='button'
                className={cat === id ? 'faq-filter-btn active' : 'faq-filter-btn'}
                onClick={() => {
                  setCat(id)
                  setOpen(0)
                }}
              >
                {cat === id ? <span className='faq-filter-bg' /> : null}
                <span className='faq-filter-text'>{label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className='faq-list reveal-item' style={fusionDelay('.08s')}>
          {items.map((item, index) => {
            const expanded = open === index
            return (
              <article key={item.q} className={expanded ? 'faq-item expanded' : 'faq-item'}>
                <button
                  className='faq-trigger'
                  type='button'
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? -1 : index)}
                >
                  <span className='faq-q-wrap'>
                    <span className='faq-num tabular-nums'>{String(index + 1).padStart(2, '0')}.</span>
                    <span className='faq-question'>{t(item.q)}</span>
                  </span>
                  <svg
                    className={expanded ? 'faq-chevron rotated' : 'faq-chevron'}
                    width='18'
                    height='18'
                    viewBox='0 0 18 18'
                    aria-hidden='true'
                  >
                    <path d='M4 7l5 5 5-5' fill='none' stroke='currentColor' strokeWidth='1.5' />
                  </svg>
                </button>
                <div className='faq-answer-wrap'>
                  <div className='faq-answer'>
                    <p>{t(item.a)}</p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
