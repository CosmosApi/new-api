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
import { cn } from '@/lib/utils'

import './content-background.css'

interface ContentBackgroundProps {
  /** Surface atmosphere below the hero: aurora | grid | waves | plain | dots */
  variant?: 'aurora' | 'grid' | 'waves' | 'plain' | 'dots'
  className?: string
  children: React.ReactNode
}

/**
 * Calm editorial backdrop for Home sections below the Hero starfield.
 * Uses soft silk-aurora ambient washes and airy vertical architectural framing
 * rails instead of dense repeating dot matrices.
 */
export function ContentBackground(props: ContentBackgroundProps) {
  const variant = props.variant ?? 'aurora'

  return (
    <div
      className={cn(
        'content-background',
        `content-background-${variant}`,
        props.className
      )}
    >
      <div aria-hidden='true' className='content-background-ambient' />
      <div aria-hidden='true' className='content-background-rails' />
      <div className='relative z-10'>{props.children}</div>
    </div>
  )
}
