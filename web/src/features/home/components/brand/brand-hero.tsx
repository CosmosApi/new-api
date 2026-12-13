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
import { ArrowRight, BookOpen, ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { LakeBackdrop } from '@/components/lake/LakeBackdrop'
import { Button } from '@/components/ui/button'
import { useStatus } from '@/hooks/use-status'
import { parseHeaderNavModulesFromStatus } from '@/lib/nav-modules'

import { useBrandName } from '../../hooks'
import { BrandProviders } from './brand-providers'

interface BrandHeroProps {
  isAuthenticated?: boolean
  dark?: boolean
}

export function BrandHero(props: BrandHeroProps) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const brandName = useBrandName()
  const modules = parseHeaderNavModulesFromStatus(status)
  const docs = typeof status?.docs_link === 'string' ? status.docs_link : ''

  return (
    <section className='lake-hero' aria-labelledby='lake-heading'>
      <LakeBackdrop dark={!!props.dark} />
      <div className='lake-intro'>
        <h1
          id='lake-heading'
          aria-label={brandName}
          className={brandName.length > 10 ? 'lake-long-name' : undefined}
        >
          {brandName === 'PicoAPI' ? (
            <>
              P
              <span className='lake-letter'>
                <span>i</span>
              </span>
              coAPI
            </>
          ) : (
            brandName
          )}
        </h1>
        <p>{t('One API for the leading AI models')}</p>
        <div className='lake-actions'>
          <Button
            size='lg'
            className='lake-primary'
            render={
              <Link to={props.isAuthenticated ? '/dashboard' : '/sign-up'} />
            }
          >
            {props.isAuthenticated ? t('Go to Dashboard') : t('Get Started')}
            <ArrowRight aria-hidden />
          </Button>
          {(docs || modules.docs) && (
            <Button
              size='lg'
              variant='outline'
              className='lake-lens lake-docs'
              render={
                docs ? (
                  <a href={docs} target='_blank' rel='noopener noreferrer' />
                ) : (
                  <Link to='/docs' />
                )
              }
            >
              <BookOpen aria-hidden />
              {docs ? t('Docs') : t('Documentation')}
            </Button>
          )}
        </div>
      </div>
      <div className='lake-bottom'>
        {modules.pricing.enabled && <BrandProviders />}
        <a
          className='lake-scroll'
          href='#overview'
          aria-label={t('Interactive Showcase')}
        >
          <ChevronDown aria-hidden />
        </a>
      </div>
    </section>
  )
}
