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

export function BrandStatus() {
  const { t } = useTranslation()
  const { models, groupRatio, isLoading, error } = usePricingData()
  const groupCount = Object.keys(groupRatio).length

  return (
    <section className='px-6 py-20 md:py-28'>
      <div className='mx-auto max-w-5xl'>
        <p className='pico-paper-kicker'>{t('Live status')}</p>
        <h2 className='pico-paper-title mt-4 text-3xl md:text-5xl'>
          {t('What this site currently publishes')}
        </h2>
        <p className='text-muted-foreground mt-5 max-w-2xl text-sm leading-relaxed md:text-base'>
          {t(
            'These counts come from the public pricing list. Request volume and uptime are not published on this page.'
          )}
        </p>
        {isLoading ? (
          <p className='text-muted-foreground mt-10 text-sm'>
            {t('Loading pricing...')}
          </p>
        ) : null}
        {error ? (
          <p className='mt-10 text-sm text-[#b42318]'>
            {t('Pricing data is unavailable right now.')}
          </p>
        ) : null}
        {!isLoading && !error ? (
          <dl className='mt-10 grid gap-4 md:grid-cols-2'>
            <div className='pico-paper-card rounded-2xl p-6'>
              <dt className='text-muted-foreground text-sm'>
                {t('Published models')}
              </dt>
              <dd className='mt-3 font-serif text-4xl'>{models.length}</dd>
            </div>
            <div className='pico-paper-card rounded-2xl p-6'>
              <dt className='text-muted-foreground text-sm'>
                {t('Pricing groups')}
              </dt>
              <dd className='mt-3 font-serif text-4xl'>{groupCount}</dd>
            </div>
          </dl>
        ) : null}
      </div>
    </section>
  )
}
