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
import {
  BookOpen,
  Box,
  ChartNoAxesColumn,
  House,
  LayoutDashboard,
  SquareTerminal,
} from 'lucide-react'
import {
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

import type { TopNavLink } from '../types'

const menuIcons: Record<string, typeof House> = {
  '/': House,
  '/dashboard': SquareTerminal,
  '/pricing': Box,
  '/rankings': ChartNoAxesColumn,
  '/docs': BookOpen,
}

function NavLabel({ label, reserve }: { label: string; reserve: string }) {
  return (
    <span className='pico-nav-label' data-reserve={reserve}>
      <span>{label}</span>
    </span>
  )
}

export function FusionLinkLabel(props: { link: TopNavLink; mobile: boolean }) {
  const { t, i18n } = useTranslation()
  const { href, title } = props.link
  const Icon = menuIcons[href]
  const english = i18n.language === 'en'
  const other = { lng: english ? 'zhCN' : 'en' }
  let visible = t(title)
  let reserve = visible
  // The public bar uses shorter captions than the console. Leave custom links alone.
  if (href === '/' && title === t('Home')) {
    if (i18n.language === 'zhCN') visible = t('Homepage')
    reserve = t('Home', other)
  } else if (href === '/pricing' && title === t('Model Square')) {
    if (english) visible = t('Models')
    reserve = english ? t('Model Square', other) : t('Models', other)
  } else if (href === '/dashboard') {
    reserve = t('Console', other)
  } else if (href === '/rankings') {
    reserve = t('Rankings', other)
  } else if (href === '/docs') {
    reserve = t('Docs', other)
  }
  if (props.mobile) {
    return (
      <>
        {Icon && <Icon size={17} strokeWidth={1.8} aria-hidden />}
        {visible}
      </>
    )
  }
  return <NavLabel label={visible} reserve={reserve} />
}

function playActionRipple(
  event: PointerEvent<HTMLAnchorElement> | FocusEvent<HTMLAnchorElement>
) {
  const link = event.currentTarget
  const pointer = 'clientX' in event
  if (!pointer && !link.matches(':focus-visible')) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const wave = link.querySelector<HTMLElement>('.pico-action-ripple')
  if (!wave?.animate) return
  const rect = link.getBoundingClientRect()
  wave.style.left = pointer ? `${event.clientX - rect.left}px` : '50%'
  wave.style.top = pointer ? `${event.clientY - rect.top}px` : '50%'
  wave.style.width = `${2 * Math.hypot(rect.width, rect.height)}px`
  wave.getAnimations().forEach((animation) => animation.cancel())
  wave.animate(
    [
      { transform: 'scale(0)', opacity: 0.9 },
      { opacity: 0.55, offset: 0.54 },
      { transform: 'scale(1)', opacity: 0 },
    ],
    { duration: 610, easing: 'cubic-bezier(.2, .55, .42, 1)' }
  )
}

export function FusionAction(props: {
  authenticated: boolean
  mobile?: boolean
  onClick: () => void
}) {
  const { t, i18n } = useTranslation()
  const chinese = i18n.language === 'zhCN' || i18n.language === 'zhTW'
  return (
    <Link
      to={props.authenticated ? '/dashboard' : '/sign-in'}
      className={cn(
        'pico-fusion-cta',
        props.authenticated ? 'pico-nav-dashboard' : 'pico-nav-login',
        props.mobile && 'pico-fusion-mobile-cta'
      )}
      onClick={props.onClick}
      onPointerEnter={playActionRipple}
      onFocus={playActionRipple}
    >
      <span className='pico-action-ripple' aria-hidden />
      {props.authenticated ? (
        <>
          <LayoutDashboard size={16} strokeWidth={1.9} aria-hidden />
          <NavLabel
            label={chinese ? t('Enter Console') : t('Dashboard')}
            reserve={
              chinese
                ? t('Dashboard', { lng: 'en' })
                : t('Enter Console', { lng: 'zhCN' })
            }
          />
        </>
      ) : (
        t('Sign in')
      )}
    </Link>
  )
}

// Follow the visible label, not the extra space reserved for its translation.
export function RibbonNavigation(props: { children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null)
  const previousLink = useRef<HTMLAnchorElement | null>(null)
  const [target, setTarget] = useState<string | null>(null)

  useLayoutEffect(() => {
    const nav = row.current
    if (!nav) return
    const links = nav.querySelectorAll<HTMLAnchorElement>('[data-nav-key]')
    const link =
      [...links].find((item) => item.dataset.navKey === target) ??
      nav.querySelector<HTMLAnchorElement>('[data-active="true"]')
    const label =
      link?.querySelector<HTMLElement>('.pico-nav-label > span') ?? link

    const align = (animate = false) => {
      if (!label || !nav.offsetWidth) {
        delete nav.dataset.ready
        return
      }
      const rect = label.getBoundingClientRect()
      const x = `${rect.left - nav.getBoundingClientRect().left}px`
      const width = `${rect.width}px`
      if (
        nav.dataset.ready &&
        nav.style.getPropertyValue('--ribbon-x') === x &&
        nav.style.getPropertyValue('--ribbon-width') === width
      ) {
        return
      }

      // Only glide between links. Reflow and translation changes must snap
      // to the new text bounds in the same frame.
      if (!animate) delete nav.dataset.ready
      nav.style.setProperty('--ribbon-x', x)
      nav.style.setProperty('--ribbon-width', width)
      if (!nav.dataset.ready) {
        nav.getBoundingClientRect()
        nav.dataset.ready = 'true'
      }
    }

    align(previousLink.current !== link)
    previousLink.current = link
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => align())
    observer.observe(nav)
    if (label) observer.observe(label)
    links.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [target, props.children])

  function highlight(element: EventTarget | null) {
    const item =
      element instanceof Element
        ? element.closest<HTMLElement>(
            '[data-nav-key]:not([aria-disabled="true"])'
          )
        : null
    setTarget(item?.dataset.navKey ?? null)
  }

  return (
    <div
      className='pico-fusion-nav-center pico-fusion-desktop-nav'
      ref={row}
      onPointerOver={(event) => {
        if (event.pointerType === 'mouse' && event.target !== row.current) {
          highlight(event.target)
        }
      }}
      onPointerLeave={() =>
        highlight(row.current?.querySelector(':focus-visible') ?? null)
      }
      onFocus={(event) => highlight(event.target)}
      onBlur={() => setTarget(null)}
    >
      {props.children}
      <span className='pico-nav-ribbon' aria-hidden='true'>
        <svg viewBox='0 0 54 8' preserveAspectRatio='none' fill='currentColor'>
          <path d='M0 4C18 -4 33 9 54 1C37 13 20 0 0 4ZM8 5C28 3 33 11 49 5C37 13 22 4 8 5Z' />
        </svg>
      </span>
    </div>
  )
}
