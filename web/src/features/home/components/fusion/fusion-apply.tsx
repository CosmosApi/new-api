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
import { useTranslation } from 'react-i18next'

import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import { fusionDelay } from './fusion-delay'

export function FusionApply() {
  const { t } = useTranslation()

  return (
    <section className='section band' id='apply'>
      <div className='wrap contact-grid'>
        <div className='reveal'>
          <p className='kicker'>{t('Get started')} · GET STARTED</p>
          <h2>{t('Create an account and make the first call')}</h2>
          <p className='lead'>
            {t('Sign up, top up, and use any model with a single key.')}
          </p>
          <div className='contact-facts'>
            <span>{t('One address for the models you already use')}</span>
            <span>{t('Prices come from this site')}</span>
            <span>{t('Keys, quotas, prices and call records stay in the console.')}</span>
          </div>
        </div>
        <div className='contact-form-wrap reveal-item' style={fusionDelay('.08s')}>
          <form className='inquiry-form' onSubmit={(event) => event.preventDefault()}>
            <div className='form-row-2'>
              <div className='field'>
                <label className='field-label' htmlFor='fusion-name'>
                  {t('Name')}
                </label>
                <Input id='fusion-name' className='field-input' placeholder={t('Your name')} readOnly />
              </div>
              <div className='field'>
                <label className='field-label' htmlFor='fusion-email'>
                  {t('Email')}
                </label>
                <Input id='fusion-email' className='field-input' type='email' placeholder='name@company.com' readOnly />
              </div>
            </div>
            <div className='field'>
              <label className='field-label' htmlFor='fusion-note'>
                {t('Note')}
              </label>
              <Textarea
                id='fusion-note'
                className='field-input field-textarea'
                rows={3}
                placeholder={t('The form is a layout sample. Use Get Started to create an account.')}
                readOnly
              />
            </div>
            <Link to='/sign-up' className='submit-cta'>
              {t('Get Started')}
            </Link>
          </form>
        </div>
      </div>
    </section>
  )
}
