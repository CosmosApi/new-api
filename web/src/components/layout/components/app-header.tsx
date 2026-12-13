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

import { PicoGlyph } from '@/components/brand/pico-mark'
import { ConfigDrawer } from '@/components/config-drawer'
import { LanguageSwitcher } from '@/components/language-switcher'
import { NotificationPopover } from '@/components/notification-popover'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { Skeleton } from '@/components/ui/skeleton'
import { SystemUpdateAction } from '@/features/system-update/system-update-action'
import { useNotifications } from '@/hooks/use-notifications'
import { useSystemConfig } from '@/hooks/use-system-config'
import { useTopNavLinks } from '@/hooks/use-top-nav-links'
import { DEFAULT_LOGO, normalizeSystemName } from '@/lib/constants'
import { cn } from '@/lib/utils'

import { defaultTopNavLinks } from '../config/top-nav.config'
import { isTopNavLinkActive } from '../lib/url-utils'
import type { TopNavLink } from '../types'
import { Header } from './header'
import { HeaderLogo } from './header-logo'
import { TopNav } from './top-nav'

type AppHeaderProps = {
  lake?: boolean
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
  lake = false,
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
  const { systemName, logo, loading, logoLoaded } = useSystemConfig()
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const displaySiteName = normalizeSystemName(systemName)

  let logoContent = (
    <HeaderLogo
      src={logo}
      loading={loading}
      logoLoaded={logoLoaded}
      className='size-full rounded-lg object-contain'
    />
  )
  if (lake && logo === DEFAULT_LOGO) {
    logoContent = <PicoGlyph className='h-full' />
  }
  if (loading) logoContent = <Skeleton className='size-full rounded-lg' />
  return (
    <Header className='pico-console-header'>
      {/* Brand mark & wordmark — identical geometry to PublicHeader */}
      <div className='console-brand @container/system-brand flex min-w-0 flex-1 items-center gap-1 lg:min-w-36'>
        <Link to='/' className='group flex min-w-0 items-center gap-2.5'>
          <div className='flex size-7 shrink-0 items-center justify-center transition-all duration-300 group-hover:scale-105'>
            {logoContent}
          </div>
          <span
            className='max-w-48 truncate font-serif text-[15px] font-medium tracking-tight'
            title={displaySiteName}
          >
            {loading ? <Skeleton className='h-4 w-16' /> : displaySiteName}
          </span>
        </Link>
        <SystemUpdateAction presentation='version' />
      </div>

      {leftContent ? (
        <div className='ms-2 flex items-center'>{leftContent}</div>
      ) : null}

      {rightContent ?? (
        <div className='console-links flex shrink-0 items-center gap-0.5 sm:gap-1'>
          {/* Desktop unified navigation bar matching PublicHeader */}
          {showTopNav && (
            <nav
              aria-label={t('Navigation')}
              className='console-pages hidden min-w-0 items-center gap-0.5 lg:flex'
            >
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
                        'text-foreground/75 hover:text-foreground whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200',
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
                    className={cn(
                      'relative whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-primary/12 text-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--primary)_22%,transparent)]'
                        : 'text-foreground/72 hover:bg-muted/70 hover:text-foreground',
                      link.disabled && 'pointer-events-none opacity-50'
                    )}
                  >
                    {t(link.title)}
                  </Link>
                )
              })}
            </nav>
          )}
          <div className='console-tools contents'>
            {showTopNav && (
              <div className='lg:hidden'>
                <TopNav
                  links={links.map((link) => ({
                    ...link,
                    isActive: isTopNavLinkActive(pathname, link.href),
                  }))}
                />
              </div>
            )}

            <div className='bg-border/40 mx-1.5 hidden h-4 w-px lg:block' />

            {showSearch && (
              <Search className='console-search w-8 flex-none [&>span]:hidden sm:[&>span]:inline' />
            )}
            <LanguageSwitcher />
            <ThemeSwitch />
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
            {showProfileDropdown && (
              <>
                <div className='bg-border/40 mx-1 h-4 w-px' />
                <ProfileDropdown />
              </>
            )}
          </div>
        </div>
      )}
    </Header>
  )
}
