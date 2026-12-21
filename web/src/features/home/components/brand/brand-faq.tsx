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

const ITEMS = [
  {
    q: 'How is PicoAPI different from calling the official API directly?',
    a: 'You call this site with a PicoAPI key. The gateway forwards the request to an enabled upstream channel, then records usage and charges the account.',
  },
  {
    q: 'Do Claude Code, Cursor or an SDK need code changes?',
    a: 'Usually you only change the base URL and the API key. Keep the client you already use.',
  },
  {
    q: 'Where do I see prices, and how does the group ratio change the charge?',
    a: 'The pricing page lists model prices. A group ratio multiplies that model price for keys in that group.',
  },
  {
    q: 'Can a key limit quota and allowed models?',
    a: 'Yes. Each key can have its own quota, expiry and model list, and it can be revoked.',
  },
  {
    q: 'What does a usage log show?',
    a: 'Usage logs show the model, tokens and cost of a request, so a charge can be checked.',
  },
  {
    q: 'What if a model is temporarily unavailable?',
    a: 'Check the pricing page and the console for the models currently enabled. A request fails if no enabled channel can serve that model.',
  },
] as const

export function BrandFaq() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(0)

  return (
    <section className='px-6 py-20 md:py-28'>
      <div className='mx-auto max-w-5xl'>
        <p className='pico-paper-kicker'>{t('FAQ')}</p>
        <h2 className='pico-paper-title mt-4 text-3xl md:text-5xl'>
          {t('Questions before the first call')}
        </h2>
        <div className='mt-10 divide-y divide-[#1414141f] border-y border-[#1414141f]'>
          {ITEMS.map((item, index) => {
            const expanded = open === index
            return (
              <div key={item.q}>
                <button
                  type='button'
                  className='flex w-full items-start justify-between gap-4 py-5 text-left'
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? -1 : index)}
                >
                  <span className='font-serif text-lg'>{t(item.q)}</span>
                  <span className='text-[#c96442]'>{expanded ? '–' : '+'}</span>
                </button>
                {expanded ? (
                  <p className='text-muted-foreground pb-5 text-sm leading-relaxed'>
                    {t(item.a)}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
