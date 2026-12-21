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
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'

import { fusionDelay } from './fusion-delay'

const SNIPPETS = {
  cli: {
    file: '~/.zshrc',
    code: `export OPENAI_BASE_URL=https://api.picoapi.com/v1
export OPENAI_API_KEY=$PICOAPI_KEY`,
  },
  typescript: {
    file: 'client.ts',
    code: `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://api.picoapi.com/v1",
  apiKey: process.env.PICOAPI_KEY,
});`,
  },
  python: {
    file: 'client.py',
    code: `from openai import OpenAI

client = OpenAI(
    base_url="https://api.picoapi.com/v1",
    api_key=os.environ["PICOAPI_KEY"],
)`,
  },
} as const

type Tab = keyof typeof SNIPPETS

const TAB_LABELS: Record<Tab, string> = {
  cli: 'CLI',
  typescript: 'TypeScript SDK',
  python: 'Python SDK',
}

export function FusionSetup() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<Tab>('cli')
  const snippet = SNIPPETS[tab]

  return (
    <section className='section band' id='setup'>
      <div className='wrap pd-integ'>
        <div className='pd-integ-copy reveal'>
          <p className='kicker'>{t('Quick setup')} · 3-MINUTE SETUP</p>
          <h2>{t('Up and running in three steps')}</h2>
          <p className='lead'>{t('Point your SDK or tool at our address. No other code changes.')}</p>
          <ol className='pd-steps'>
            <li>
              <span className='pd-step-n tabular-nums'>01</span>
              <div>
                <div className='pd-step-title'>{t('Create an account')}</div>
                <div className='pd-step-desc'>{t('Sign up with your email and top up your balance.')}</div>
              </div>
            </li>
            <li>
              <span className='pd-step-n tabular-nums'>02</span>
              <div>
                <div className='pd-step-title'>{t('Create an API key')}</div>
                <div className='pd-step-desc'>{t('Generate a key in the console and set its quota if needed.')}</div>
              </div>
            </li>
            <li>
              <span className='pd-step-n tabular-nums'>03</span>
              <div>
                <div className='pd-step-title'>{t('Change the base URL')}</div>
                <div className='pd-step-desc'>{t('Point your SDK or tool at our address. No other code changes.')}</div>
              </div>
            </li>
          </ol>
          <Link to='/sign-up' className='pd-btn'>
            {t('Get Started')}
          </Link>
        </div>
        <div className='pd-code reveal-item' style={fusionDelay('.08s')}>
          <div className='pd-code-head'>
            <div className='pd-code-tabs' role='tablist' aria-label={t('Setup examples')}>
              {(['cli', 'typescript', 'python'] as const).map((item) => (
                <button
                  key={item}
                  type='button'
                  className={tab === item ? 'pd-code-tab on' : 'pd-code-tab'}
                  role='tab'
                  aria-selected={tab === item}
                  onClick={() => setTab(item)}
                >
                  {tab === item ? <span className='pd-code-pill' /> : null}
                  <span className='pd-code-tab-label'>
                    {TAB_LABELS[item]}
                  </span>
                </button>
              ))}
            </div>
            <CopyButton value={snippet.code} size='sm' variant='ghost' className='pd-code-copy'>
              {t('Copy')}
            </CopyButton>
          </div>
          <div className='pd-code-stack'>
            <div className='pd-code-pane on'>
              <div className='pd-code-file'>{snippet.file}</div>
              <pre className='pd-code-pre'>{snippet.code}</pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
