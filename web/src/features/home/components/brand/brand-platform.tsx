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
import { useTranslation } from 'react-i18next'

const PROVIDERS = [
  'Claude',
  'OpenAI',
  'Gemini',
  'DeepSeek',
  'Qwen',
  'GLM',
  'Kimi',
] as const

export function BrandPlatform() {
  const { t } = useTranslation()
  const steps = [
    {
      index: '01',
      title: t('Client'),
      desc: t('Claude Code, Cursor, and OpenAI-compatible clients.'),
    },
    {
      index: '02',
      title: t('PicoAPI gateway'),
      desc: t('Key checks, model routing, quota and billing.'),
    },
    {
      index: '03',
      title: t('Upstream channels'),
      desc: t('Requests go to the channels enabled in the console.'),
    },
  ]

  return (
    <section className='border-y pico-paper-rule px-6 py-20 md:py-28'>
      <div className='mx-auto max-w-5xl'>
        <p className='pico-paper-kicker'>{t('Platform')}</p>
        <h2 className='pico-paper-title mt-4 max-w-3xl text-3xl md:text-5xl'>
          {t('One managed entry for upstream models')}
        </h2>
        <p className='text-muted-foreground mt-5 max-w-2xl text-sm leading-relaxed md:text-base'>
          {t(
            'Keep the SDK or client you already use, and point it at this site. The gateway handles forwarding, authentication, billing and records.'
          )}
        </p>
        <ol className='mt-12 grid gap-4 md:grid-cols-3'>
          {steps.map((step) => (
            <li key={step.index} className='pico-paper-card rounded-2xl p-6'>
              <span className='font-mono text-xs tracking-[0.16em] text-[#c96442]'>
                {step.index}
              </span>
              <h3 className='mt-4 font-serif text-xl'>{step.title}</h3>
              <p className='text-muted-foreground mt-2 text-sm leading-relaxed'>
                {step.desc}
              </p>
            </li>
          ))}
        </ol>
        <p className='text-muted-foreground mt-8 text-sm'>
          {t('Models from these providers, one key for all of them')}
        </p>
        <ul className='mt-3 flex flex-wrap gap-2'>
          {PROVIDERS.map((name) => (
            <li
              key={name}
              className='pico-paper-card rounded-full px-3 py-1 text-sm'
            >
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
