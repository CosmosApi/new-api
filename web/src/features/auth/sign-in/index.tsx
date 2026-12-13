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
import { Link, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { PicoGlyph } from '@/components/brand/pico-mark'
import { LakePublicLayout } from '@/components/lake/LakePublicLayout'
import { useStatus } from '@/hooks/use-status'
import { useSystemConfig } from '@/hooks/use-system-config'
import { DEFAULT_LOGO } from '@/lib/constants'

import { TermsFooter } from '../components/terms-footer'
import { UserAuthForm } from './components/user-auth-form'

export function SignIn() {
  const { t } = useTranslation()
  const { redirect } = useSearch({ from: '/(auth)/sign-in' })
  const { status } = useStatus()
  const { logo } = useSystemConfig()

  return (
    <LakePublicLayout variant='login'>
      <main className='lake-entry'>
        <div className='lake-lens lake-login-card'>
          <div className='lake-login-title'>
            {logo === DEFAULT_LOGO ? (
              <PicoGlyph className='h-12' />
            ) : (
              <img
                src={logo}
                alt=''
                className='size-12 rounded-xl object-contain'
              />
            )}
            <h1>{t('Sign in')}</h1>
          </div>
          <UserAuthForm redirectTo={redirect} />
          {!status?.self_use_mode_enabled &&
            status?.register_enabled !== false && (
              <p className='text-muted-foreground text-left text-sm sm:text-base'>
                {t("Don't have an account?")}{' '}
                <Link
                  to='/sign-up'
                  className='hover:text-primary font-medium underline underline-offset-4'
                >
                  {t('Sign up')}
                </Link>
              </p>
            )}

          <TermsFooter
            variant='sign-in'
            status={status}
            className='text-center'
          />
        </div>
      </main>
    </LakePublicLayout>
  )
}
