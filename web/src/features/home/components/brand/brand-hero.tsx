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

import { FusionShelf } from '../fusion/fusion-shelf'

interface BrandHeroProps {
  isAuthenticated?: boolean
}

export function BrandHero(props: BrandHeroProps) {
  const { t } = useTranslation()

  return (
    <section className='hero'>
      <div className='wrap hero-inner'>
        <p className='hero-kicker'>
          <span>Pico Router</span>
          <span>·</span>
          <span>{t('Multi-model gateway')}</span>
          <span>·</span>
          <span>{t('Usage records stay in the console')}</span>
        </p>
        <h1 className='hero-heading'>
          {t('A unified intelligent scheduling platform for enterprise teams')}
        </h1>
      </div>
      <FusionShelf isAuthenticated={props.isAuthenticated} />
    </section>
  )
}
