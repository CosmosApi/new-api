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
import { LakePublicLayout } from '@/components/lake/LakePublicLayout'
import { useSystemConfig } from '@/hooks/use-system-config'
import { DEFAULT_LOGO } from '@/lib/constants'

type AuthLayoutProps = {
  title?: string
  children: ReactNode
}

export function AuthLayout({ title, children }: AuthLayoutProps) {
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
            {title && <h1>{title}</h1>}
          </div>
          {children}
        </div>
      </main>
    </LakePublicLayout>
  )
}
