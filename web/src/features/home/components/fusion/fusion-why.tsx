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

export function FusionWhy() {
  const { t } = useTranslation()

  return (
    <section className='section band' id='why'>
      <div className='wrap'>
        <div className='band-header reveal'>
          <p className='kicker'>{t('Why this gateway')} · WHY THIS GATEWAY</p>
          <h2>{t('Keep the client, change the address')}</h2>
        </div>
        <div className='adv-bento'>
          <article className='adv-card adv-card-wide reveal-item'>
            <div className='adv-top-row'>
              <h3 className='adv-title'>01. {t('Uptime')}</h3>
              <span className='adv-metric-inline'>{t('Not published')}</span>
            </div>
            <p className='adv-desc'>
              {t('Request volume and uptime are not published on this page.')}
            </p>
            <div className='uptime-empty'>{t('No public uptime series is available.')}</div>
            <div className='uptime-legend'>
              <span>{t('90 days ago')}</span>
              <div className='uptime-legend-keys'>
                <span>
                  <i className='nodata' />
                  {t('Not published')}
                </span>
              </div>
              <span>{t('Today')}</span>
            </div>
          </article>
          <article className='adv-card reveal-item' style={fusionDelay('.06s')}>
            <h3 className='adv-title'>02. {t('Keep your current client')}</h3>
            <p className='adv-desc'>
              {t('Claude Code, Cursor, and OpenAI-compatible clients.')}
            </p>
          </article>
          <article className='adv-card reveal-item' style={fusionDelay('.1s')}>
            <h3 className='adv-title'>03. {t('Usage records')}</h3>
            <p className='adv-desc'>
              {t('Usage logs keep the model, tokens and cost of each call. Prompts and replies are forwarded to the provider, not stored.')}
            </p>
          </article>
          <article className='adv-card reveal-item' style={fusionDelay('.14s')}>
            <h3 className='adv-title'>04. {t('See the price of each model')}</h3>
            <p className='adv-desc'>
              {t('Prices come from this site. Open the pricing page for every group.')}
            </p>
          </article>
          <article className='adv-card reveal-item' style={fusionDelay('.18s')}>
            <h3 className='adv-title'>05. {t('Scoped keys, instant revoke')}</h3>
            <p className='adv-desc'>
              {t('Give each key its own quota, expiry, model list and allowed IPs. Revoke it and the next request is refused.')}
            </p>
          </article>
        </div>
      </div>
    </section>
  )
}
