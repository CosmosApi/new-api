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
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { PicoGlyph } from '@/components/brand/pico-mark'
import { LakePublicLayout } from '@/components/lake/LakePublicLayout'
import { Footer } from '@/components/layout/components/footer'
import { PageTransition } from '@/components/page-transition'
import { RichContent } from '@/components/rich-content'
import { Skeleton } from '@/components/ui/skeleton'
import { useSystemConfig } from '@/hooks/use-system-config'
import { DEFAULT_LOGO } from '@/lib/constants'
import { isHttpUrl, isLikelyHtml } from '@/lib/content-format'
import { requireServerSuccess } from '@/lib/server-error-message'

import { getAboutContent } from './api'

function EmptyAboutState() {
  const { t } = useTranslation()
  const { logo, systemName } = useSystemConfig()
  return (
    <main className='lake-about-intro'>
      <article className='lake-lens'>
        {logo === DEFAULT_LOGO ? (
          <PicoGlyph className='h-16' />
        ) : (
          <img
            src={logo}
            alt=''
            className='size-16 rounded-2xl object-contain'
          />
        )}
        <h1>{systemName}</h1>
        <p>{t('One API for the leading AI models')}</p>
        <nav aria-label={t('About')}>
          <Link to='/docs'>{t('Documentation')}</Link>
          <Link to='/pricing'>{t('Model Square')}</Link>
        </nav>
      </article>
    </main>
  )
}

export function About() {
  const { t } = useTranslation()
  const { data, isLoading } = useQuery({
    queryKey: ['about-content'],
    queryFn: async () => requireServerSuccess(await getAboutContent()),
  })

  const rawContent = data?.data?.trim() ?? ''
  const hasContent = rawContent.length > 0
  const isUrl = hasContent && isHttpUrl(rawContent)
  const contentIsHtml = hasContent && isLikelyHtml(rawContent)

  if (isLoading) {
    return (
      <LakePublicLayout variant='about'>
        <div className='lake-reading mx-auto flex max-w-4xl flex-col gap-4 py-12'>
          <Skeleton className='h-8 w-[45%] rounded-xl' />
          <Skeleton className='h-4 w-full' />
          <Skeleton className='h-4 w-[90%]' />
          <Skeleton className='h-4 w-[80%]' />
        </div>
      </LakePublicLayout>
    )
  }

  if (!hasContent) {
    return (
      <LakePublicLayout variant='about'>
        <PageTransition className='pt-16'>
          <EmptyAboutState />
        </PageTransition>
        <Footer />
      </LakePublicLayout>
    )
  }

  if (isUrl) {
    return (
      <LakePublicLayout variant='about'>
        <iframe
          src={rawContent}
          className='h-svh w-full border-0 pt-24'
          title={t('About')}
          sandbox='allow-forms allow-popups allow-popups-to-escape-sandbox allow-scripts'
        />
      </LakePublicLayout>
    )
  }

  if (contentIsHtml) {
    return (
      <LakePublicLayout variant='about'>
        <div className='pt-24'>
          <RichContent
            mode='html'
            htmlVariant='isolated'
            content={rawContent}
            className='prose-neutral dark:prose-invert max-w-none'
          />
        </div>
        <Footer />
      </LakePublicLayout>
    )
  }

  return (
    <LakePublicLayout variant='about'>
      <PageTransition className='lake-reading mx-auto max-w-4xl px-4 pt-24 pb-16 sm:px-6'>
        <article className='pico-surface-panel rounded-3xl p-7 sm:p-10'>
          <RichContent
            mode='markdown'
            content={rawContent}
            className='prose-neutral dark:prose-invert max-w-none'
          />
        </article>
      </PageTransition>
      <Footer />
    </LakePublicLayout>
  )
}
