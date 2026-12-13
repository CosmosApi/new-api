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
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { LakePublicLayout } from '@/components/lake/LakePublicLayout'
import { Footer } from '@/components/layout/components/footer'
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

export function Docs() {
  const { t } = useTranslation()
  const [activeSection, setActiveSection] = useState<DocSection>('quick-start')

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
    <LakePublicLayout variant='docs'>
      <PageTransition className='lake-reading mx-auto w-full max-w-[1320px] px-4 pt-20 pb-16 sm:px-6 sm:pt-24 lg:px-8'>
        <div className='docs-container'>
          {/* Desktop sticky sidebar / mobile horizontal bar */}
          <aside className='docs-sidebar lake-lens rounded-2xl'>
            <div className='docs-sidebar-header'>
              <p className='text-muted-foreground font-mono text-[10px] tracking-[0.18em] uppercase'>
                PicoAPI
              </p>
              <h2 className='mt-1 font-serif text-xl font-medium tracking-tight'>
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
                    onClick={() => setActiveSection(id)}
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

          {/* Main editorial reading canvas */}
          <main className='docs-content pico-surface-panel rounded-2xl'>
            <div key={activeSection} className='docs-content-inner'>
              {renderContent()}
            </div>
          </main>
        </div>
      </PageTransition>
      <Footer />
    </LakePublicLayout>
  )
}
