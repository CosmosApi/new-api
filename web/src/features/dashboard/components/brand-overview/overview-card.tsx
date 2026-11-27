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
import type { PointerEvent, ReactNode } from 'react'

import { cn } from '@/lib/utils'

function trackBentoSpotlight(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
  el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
}

interface OverviewCardProps {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
  bodyClassName?: string
  children: ReactNode
}

/**
 * Bento section frame for the PicoAPI console: hairline border, subtle
 * cursor-following spotlight, and editorial serif header.
 */
export function OverviewCard(props: OverviewCardProps) {
  return (
    <section
      onPointerMove={trackBentoSpotlight}
      className={cn(
        'pico-bento-card flex flex-col overflow-hidden rounded-2xl',
        props.className
      )}
    >
      {(props.title || props.actions) && (
        <header className='border-border/50 flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4'>
          <div className='min-w-0'>
            {props.title && (
              <h3 className='font-serif text-lg font-medium tracking-tight'>
                {props.title}
              </h3>
            )}
            {props.description && (
              <p className='text-muted-foreground mt-0.5 text-xs'>
                {props.description}
              </p>
            )}
          </div>
          {props.actions && (
            <div className='flex shrink-0 items-center gap-2'>
              {props.actions}
            </div>
          )}
        </header>
      )}
      <div className={cn('flex-1 p-5', props.bodyClassName)}>
        {props.children}
      </div>
    </section>
  )
}
