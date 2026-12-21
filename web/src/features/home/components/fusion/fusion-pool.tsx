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

import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'

import { fusionDelay } from './fusion-delay'

export function FusionPool() {
  const { t, i18n } = useTranslation()
  const { models, groupRatio, isLoading } = usePricingData()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const unpublished = t('Not published')

  return (
    <section className='section band' id='pool'>
      <div className='wrap'>
        <div className='pool-head reveal'>
          <div>
            <p className='kicker'>{t('Live status')} · LIVE STATUS</p>
            <h2>{t('What this site currently publishes')}</h2>
            <p className='lead'>
              {t(
                'These counts come from the public pricing list. Request volume and uptime are not published on this page.'
              )}
            </p>
          </div>
          <span className='pool-live'>
            <i />
            {t('Public catalog')}
          </span>
        </div>
        <div className='pool-panel reveal-item' style={fusionDelay('.08s')}>
          <div className='pool-kpis'>
            <div className='pool-kpi'>
              <span className='pool-kpi-label'>{t('Published models')}</span>
              <span className='pool-kpi-value tabular-nums'>
                {isLoading ? '—' : formatNumber(models.length, locale)}
              </span>
              <span className='pool-kpi-sub'>{t('From pricing list')}</span>
            </div>
            <div className='pool-kpi'>
              <span className='pool-kpi-label'>{t('Pricing groups')}</span>
              <span className='pool-kpi-value tabular-nums'>
                {isLoading ? '—' : formatNumber(Object.keys(groupRatio).length, locale)}
              </span>
              <span className='pool-kpi-sub'>{t('From pricing list')}</span>
            </div>
            <div className='pool-kpi'>
              <span className='pool-kpi-label'>{t('Requests per minute')}</span>
              <span className='pool-kpi-value'>{unpublished}</span>
              <span className='pool-kpi-sub'>{unpublished}</span>
            </div>
            <div className='pool-kpi'>
              <span className='pool-kpi-label'>{t('Uptime')}</span>
              <span className='pool-kpi-value'>{unpublished}</span>
              <span className='pool-kpi-sub'>{unpublished}</span>
            </div>
          </div>
          <div className='pool-body'>
            <div className='pool-block pool-chart'>
              <div className='pool-block-head'>
                <span>{t('Concurrency in the last minute')}</span>
                <span className='tabular-nums'>{unpublished}</span>
              </div>
              <div className='pool-empty-panel'>{t('No public traffic series is available.')}</div>
              <div className='pool-nodes'>
                <div className='pool-node state-idle'>
                  <div className='pool-node-top'>
                    <span className='pool-node-code'>{t('Nodes')}</span>
                    <span className='pool-node-city'>{unpublished}</span>
                    <span className='pool-node-ok'>{unpublished}</span>
                  </div>
                  <div className='pool-node-nums tabular-nums'>
                    <span>
                      <b>—</b> {t('Concurrency')}
                    </span>
                    <span>
                      <b>—</b> {t('Accounts')}
                    </span>
                    <span>
                      <b>—</b>
                    </span>
                  </div>
                  <i className='pool-bar'>
                    <b style={{ transform: 'scaleX(0)' }} />
                  </i>
                </div>
              </div>
            </div>
            <div className='pool-block pool-side'>
              <div className='pool-block-head'>
                <span>{t('Account health')}</span>
              </div>
              <p className='pool-empty'>{t('No public account pool is listed.')}</p>
              <div className='pool-legend tabular-nums'>
                <span>
                  <i className='ok' />
                  {t('Schedulable')} —
                </span>
                <span>
                  <i className='cool' />
                  {t('Cooling')} —
                </span>
                <span>
                  <i className='off' />
                  {t('Paused')} —
                </span>
              </div>
              <div className='pool-block-head pool-models-head'>
                <span>{t('Requests by model')}</span>
              </div>
              <p className='pool-empty'>{unpublished}</p>
            </div>
          </div>
          <div className='pool-foot'>
            {t('This panel keeps the status layout. Unpublished figures stay empty.')}
          </div>
        </div>
      </div>
    </section>
  )
}
