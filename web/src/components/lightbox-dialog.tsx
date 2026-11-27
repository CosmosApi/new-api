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
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export interface LightboxDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  index: number
  total: number
  onIndexChange: (nextIndex: number) => void
  title: ReactNode
  subtitle?: ReactNode
  badge?: ReactNode
  itemKey: string | number
  children: ReactNode
  footer?: ReactNode
  className?: string
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  )
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0')
}

export function LightboxDialog(props: LightboxDialogProps) {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  const [direction, setDirection] = useState(1)
  const { open, index, total, onIndexChange } = props
  const canNavigate = total > 1

  const stepTo = (nextIndex: number, nextDirection: number) => {
    if (total <= 0) return
    const normalized = ((nextIndex % total) + total) % total
    setDirection(nextDirection)
    onIndexChange(normalized)
  }

  useEffect(() => {
    if (!open || !canNavigate) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setDirection(-1)
        onIndexChange(((index - 1) % total + total) % total)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setDirection(1)
        onIndexChange((index + 1) % total)
      } else if (event.key === 'Home') {
        event.preventDefault()
        setDirection(-1)
        onIndexChange(0)
      } else if (event.key === 'End') {
        event.preventDefault()
        setDirection(1)
        onIndexChange(total - 1)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, canNavigate, index, total, onIndexChange])

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          'pico-lightbox-shell flex max-h-[92vh] w-full flex-col gap-0 overflow-hidden rounded-2xl border p-0 shadow-2xl sm:max-w-4xl',
          props.className
        )}
      >
        {/* Top Lightbox Bar */}
        <div className='border-border/70 bg-card/85 flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3 backdrop-blur-md sm:px-6'>
          <div className='flex min-w-0 items-center gap-2.5'>
            <span className='bg-muted/80 text-foreground border-border/70 inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums'>
              {padTwo(index + 1)} / {padTwo(Math.max(total, 1))}
            </span>
            {props.badge && (
              <span className='hidden shrink-0 sm:inline-flex'>
                {props.badge}
              </span>
            )}
            <div className='min-w-0'>
              <DialogTitle className='truncate font-serif text-base font-medium sm:text-lg'>
                {props.title}
              </DialogTitle>
              {props.subtitle && (
                <DialogDescription className='text-muted-foreground hidden truncate text-xs sm:block'>
                  {props.subtitle}
                </DialogDescription>
              )}
            </div>
          </div>

          <div className='flex shrink-0 items-center gap-1.5'>
            {canNavigate && (
              <div
                role='group'
                aria-label={t('Keyboard navigation')}
                className='flex items-center gap-1'
              >
                <Button
                  type='button'
                  variant='outline'
                  size='icon-sm'
                  className='rounded-full'
                  onClick={() => stepTo(index - 1, -1)}
                  aria-label={t('Previous item')}
                >
                  <ChevronLeft className='size-4' />
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  size='icon-sm'
                  className='rounded-full'
                  onClick={() => stepTo(index + 1, 1)}
                  aria-label={t('Next item')}
                >
                  <ChevronRight className='size-4' />
                </Button>
              </div>
            )}
            <Button
              type='button'
              variant='ghost'
              size='icon-sm'
              className='rounded-full'
              onClick={() => props.onOpenChange(false)}
              aria-label={t('Close')}
            >
              <X className='size-4' />
            </Button>
          </div>
        </div>

        {/* Animated Center Stage */}
        <div className='pico-lightbox-stage relative min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6'>
          <AnimatePresence mode='wait' initial={false} custom={direction}>
            <motion.div
              key={props.itemKey}
              custom={direction}
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * 28, scale: 0.985 }
              }
              animate={
                reduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, x: 0, scale: 1 }
              }
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * -28, scale: 0.985 }
              }
              transition={{
                type: 'spring',
                stiffness: 380,
                damping: 32,
                mass: 0.85,
              }}
            >
              {props.children}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Lightbox Rail */}
        <div className='border-border/70 bg-card/75 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t px-4 py-3 backdrop-blur-md sm:px-6'>
          {canNavigate ? (
            <div className='flex items-center gap-1.5'>
              {Array.from({ length: total }, (_, idx) => {
                const active = idx === index
                return (
                  <button
                    key={idx}
                    type='button'
                    onClick={() => stepTo(idx, idx > index ? 1 : -1)}
                    aria-label={`${idx + 1} / ${total}`}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'h-1.5 cursor-pointer rounded-full transition-all duration-300',
                      active
                        ? 'bg-primary w-7'
                        : 'bg-border hover:bg-muted-foreground/50 w-2'
                    )}
                  />
                )
              })}
            </div>
          ) : (
            <div />
          )}

          <div className='flex items-center gap-3'>
            {props.footer}
            {canNavigate && (
              <div className='text-muted-foreground hidden items-center gap-1.5 font-mono text-[11px] sm:flex'>
                <kbd className='bg-muted border-border/80 rounded border px-1.5 py-0.5'>
                  ←
                </kbd>
                <kbd className='bg-muted border-border/80 rounded border px-1.5 py-0.5'>
                  →
                </kbd>
                <kbd className='bg-muted border-border/80 rounded border px-1.5 py-0.5'>
                  ESC
                </kbd>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
