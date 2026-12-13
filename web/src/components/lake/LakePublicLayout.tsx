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
import type { ReactNode } from 'react'

import { PicoGlyph } from '@/components/brand/pico-mark'
import { PublicLayout } from '@/components/layout'
import { useTheme } from '@/context/theme-provider'
import { useSystemConfig } from '@/hooks/use-system-config'
import { DEFAULT_LOGO } from '@/lib/constants'

import { LakeBackdrop } from './LakeBackdrop'

import '@/styles/lake-home.css'
import '@/styles/lake-public.css'

interface LakePublicLayoutProps {
  children: ReactNode
  variant: 'login' | 'catalog' | 'rankings' | 'docs' | 'about'
}

/** Public pages keep a fixed background while the content scrolls. */
export function LakePublicLayout(props: LakePublicLayoutProps) {
  const { resolvedTheme } = useTheme()
  const { logo } = useSystemConfig()
  return (
    <div className={`lake-page lake-public lake-${props.variant}`}>
      <LakeBackdrop dark={resolvedTheme === 'dark'} />
      <PublicLayout
        disableAmbientBackdrop
        showMainContainer={false}
        showAuthButtons={props.variant !== 'login'}
        logo={logo === DEFAULT_LOGO ? <PicoGlyph /> : undefined}
      >
        {props.children}
      </PublicLayout>
    </div>
  )
}
