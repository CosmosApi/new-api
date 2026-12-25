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
import { Book, Code2, Coins, Database, HelpCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PublicLayout } from '@/components/layout'
import { PublicFusionFooter } from '@/components/layout/components/public-fusion-footer'
import { PageTransition } from '@/components/page-transition'
import { cn } from '@/lib/utils'

import './docs.css'
import { ApiReferenceContent } from './sections/api-reference'
import { BillingContent } from './sections/billing'
import { FaqContent } from './sections/faq'
import { ModelsContent } from './sections/models'
import { QuickStartContent } from './sections/quick-start'

type DocSection = 'quick-start' | 'api-reference' | 'models' | 'billing' | 'faq'

const DOC_SECTIONS = [
  { id: 'quick-start', icon: Book, labelKey: 'Quick Start' },
  { id: 'api-reference', icon: Code2, labelKey: 'API Reference' },
  { id: 'models', icon: Database, labelKey: 'Models' },
  { id: 'billing', icon: Coins, labelKey: 'Billing' },
  { id: 'faq', icon: HelpCircle, labelKey: 'FAQ' },
] as const

const DOC_SECTION_IDS = new Set<string>(DOC_SECTIONS.map((section) => section.id))

function readSectionFromHash(): DocSection {
  const hash = window.location.hash.replace(/^#/, '')
  if (DOC_SECTION_IDS.has(hash)) {
    return hash as DocSection
  }
  return 'quick-start'
}

export function Docs() {
  const { t } = useTranslation()
  const [activeSection, setActiveSection] = useState<DocSection>('quick-start')

  useEffect(() => {
    const syncFromHash = () => {
      setActiveSection(readSectionFromHash())
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  const selectSection = (id: DocSection) => {
    setActiveSection(id)
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`)
    }
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'quick-start':
        return <QuickStartContent />
      case 'api-reference':
        return <ApiReferenceContent />
      case 'models':
        return <ModelsContent />
      case 'billing':
        return <BillingContent />
      case 'faq':
        return <FaqContent />
    }
  }

  return (
    <PublicLayout showMainContainer={false}>
      <PageTransition
        id='top'
        className='pico-fusion-public mx-auto w-full max-w-[1320px] px-4 pt-20 pb-16 sm:px-6 sm:pt-24 lg:px-8'
      >
        <div className='docs-container'>
          <aside className='docs-sidebar'>
            <div className='docs-sidebar-header'>
              <p className='pico-public-kicker'>
                <i aria-hidden='true' />
                Pico Router
              </p>
              <h2 className='pico-public-title text-[1.35rem]'>
                {t('Documentation')}
              </h2>
            </div>
            <nav className='docs-nav' aria-label={t('Documentation')}>
              {DOC_SECTIONS.map(({ id, icon: Icon, labelKey }) => {
                const isActive = activeSection === id
                return (
                  <button
                    key={id}
                    type='button'
                    onClick={() => selectSection(id)}
                    className={cn('docs-nav-item', isActive && 'active')}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className='docs-nav-icon' aria-hidden='true' />
                    <span>{t(labelKey)}</span>
                  </button>
                )
              })}
            </nav>
          </aside>

          <main className='docs-content'>
            <div key={activeSection} className='docs-content-inner'>
              {renderContent()}
            </div>
          </main>
        </div>
      </PageTransition>
      <PublicFusionFooter />
    </PublicLayout>
  )
}
