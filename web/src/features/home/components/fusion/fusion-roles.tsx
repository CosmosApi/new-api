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

import { fusionDelay } from './fusion-delay'

const ROLES = [
  {
    tag: 'Developers',
    title: 'Keep the SDK or client you already use',
    items: [
      'Change the base URL and the API key',
      'Claude Code, Cursor, and OpenAI-compatible clients.',
      'Call records stay in the console',
    ],
  },
  {
    tag: 'Finance',
    title: 'Every charge has a record',
    items: [
      'Prices come from this site',
      'Usage logs show the model, tokens and cost of a request',
      'A group ratio multiplies that model price for keys in that group',
    ],
  },
  {
    tag: 'Security',
    title: 'Keys stay scoped',
    items: [
      'Each key can have its own quota, expiry and model list',
      'Allowed IPs can be set on a key',
      'Revoke a key and the next request is refused',
    ],
  },
  {
    tag: 'Operators',
    title: 'Start from the console',
    items: [
      'Create an account and top up the balance',
      'Generate a key and set its quota if needed',
      'Point the client at this site',
    ],
  },
] as const

export function FusionRoles() {
  const { t } = useTranslation()

  return (
    <section className='section band' id='roles'>
      <div className='wrap'>
        <div className='roles-head reveal'>
          <p className='kicker'>{t('Who it is for')} · FOR EVERY TEAM</p>
          <h2>{t('One gateway for the people who call, pay and review')}</h2>
          <p className='lead'>
            {t('Developers keep their tools. Finance can check a charge. Security can scope a key.')}
          </p>
        </div>
        <div className='pd-roles'>
          {ROLES.map((role, index) => (
            <article
              key={role.tag}
              className='pd-role reveal-item'
              style={fusionDelay(`${index * 0.06}s`)}
            >
              <span className='pd-role-tag'>{t(role.tag)}</span>
              <h3 className='pd-role-title'>{t(role.title)}</h3>
              <ul>
                {role.items.map((item) => (
                  <li key={item}>{t(item)}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
