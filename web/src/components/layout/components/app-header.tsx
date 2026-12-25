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
import { Link, useRouterState } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { ConfigDrawer } from '@/components/config-drawer'
import { LanguageSwitcher } from '@/components/language-switcher'
import { NotificationPopover } from '@/components/notification-popover'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { FusionWordmark } from '@/features/home/components/fusion/fusion-wordmark'
import { SystemUpdateAction } from '@/features/system-update/system-update-action'
import { useNotifications } from '@/hooks/use-notifications'
import { useTopNavLinks } from '@/hooks/use-top-nav-links'
import { cn } from '@/lib/utils'

import { defaultTopNavLinks } from '../config/top-nav.config'
import { isTopNavLinkActive } from '../lib/url-utils'
import type { TopNavLink } from '../types'
import { TopNav } from './top-nav'

type AppHeaderProps = {
  navLinks?: TopNavLink[]
  showTopNav?: boolean
  leftContent?: React.ReactNode
  showSearch?: boolean
  rightContent?: React.ReactNode
  showNotifications?: boolean
  showConfigDrawer?: boolean
  showProfileDropdown?: boolean
}

export function AppHeader({
  navLinks = defaultTopNavLinks,
  showTopNav = true,
  leftContent,
  showSearch = true,
  rightContent,
  showNotifications = true,
  showConfigDrawer = false,
  showProfileDropdown = true,
}: AppHeaderProps) {
  const { t } = useTranslation()
  const dynamicLinks = useTopNavLinks()
  const links = dynamicLinks.length > 0 ? dynamicLinks : navLinks
  const notifications = useNotifications()
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  return (
    <header className='pico-console-header pico-fusion-header sticky top-0 z-40 w-full shrink-0'>
      <nav aria-label={t('Navigation')} className='pico-fusion-console-nav'>
        <div className='pico-fusion-nav-brand flex min-w-0 items-center gap-2'>
          <SidebarTrigger
            variant='ghost'
            className='size-8 shrink-0 md:hidden'
          />
          <Link to='/' className='group flex min-w-0 items-center'>
            <FusionWordmark />
          </Link>
          <SystemUpdateAction presentation='version' />
          {leftContent ? (
            <div className='ms-2 flex items-center'>{leftContent}</div>
          ) : null}
        </div>

        {showTopNav ? (
          <>
            <div className='pico-fusion-nav-center hidden min-w-0 items-center lg:flex'>
              {links.map((link) => {
                const isActive = isTopNavLinkActive(pathname, link.href)
                if (link.external) {
                  return (
                    <a
                      key={`${link.title}:${link.href}`}
                      href={link.href}
                      title={t(link.title)}
                      target='_blank'
                      rel='noopener noreferrer'
                      aria-disabled={link.disabled}
                      tabIndex={link.disabled ? -1 : undefined}
                      className={cn(
                        'pico-fusion-navlink whitespace-nowrap',
                        link.disabled && 'pointer-events-none opacity-50'
                      )}
                    >
                      {t(link.title)}
                    </a>
                  )
                }
                return (
                  <Link
                    key={`${link.title}:${link.href}`}
                    to={link.href}
                    title={t(link.title)}
                    disabled={link.disabled}
                    aria-current={isActive ? 'page' : undefined}
                    data-active={isActive ? 'true' : undefined}
                    className={cn(
                      'pico-fusion-navlink whitespace-nowrap',
                      link.disabled && 'pointer-events-none opacity-50'
                    )}
                  >
                    {t(link.title)}
                  </Link>
                )
              })}
            </div>
            <div className='lg:hidden'>
              <TopNav
                links={links.map((link) => ({
                  ...link,
                  isActive: isTopNavLinkActive(pathname, link.href),
                }))}
              />
            </div>
          </>
        ) : null}

        {rightContent ?? (
          <div className='pico-fusion-nav-actions flex shrink-0 items-center gap-0.5 sm:gap-1'>
            {showSearch && (
              <Search className='w-8 flex-none [&>span]:hidden sm:[&>span]:inline' />
            )}
            <LanguageSwitcher />
            {showNotifications && (
              <NotificationPopover
                open={notifications.popoverOpen}
                onOpenChange={notifications.setPopoverOpen}
                unreadCount={notifications.unreadCount}
                activeTab={notifications.activeTab}
                onTabChange={notifications.setActiveTab}
                notice={notifications.notice}
                announcements={notifications.announcements}
                loading={notifications.loading}
              />
            )}
            {showConfigDrawer && <ConfigDrawer />}
            {showProfileDropdown && <ProfileDropdown />}
          </div>
        )}
      </nav>
    </header>
  )
}
