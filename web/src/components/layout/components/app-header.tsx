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
import { ConfigDrawer } from '@/components/config-drawer'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useMediaQuery } from '@/hooks/use-media-query'

import type { TopNavLink } from '../types'
import { PublicHeader } from './public-header'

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
  navLinks,
  showTopNav = true,
  leftContent,
  showSearch = true,
  rightContent,
  showNotifications = true,
  showConfigDrawer = false,
  showProfileDropdown = true,
}: AppHeaderProps) {
  const compact = useMediaQuery('(width < 600px)')
  const useDefaultActions = rightContent == null
  const searchInMenu = compact && showTopNav
  const search = useDefaultActions && showSearch && (
    <Search iconOnly={!searchInMenu} />
  )

  return (
    <PublicHeader
      appearance='fusion'
      className='pico-console-header'
      navLinks={navLinks}
      showNavigation={showTopNav}
      showAuthButtons={false}
      showNotifications={useDefaultActions && showNotifications}
      showLanguageSwitcher={useDefaultActions}
      showThemeSwitch={useDefaultActions}
      leftContent={
        <>
          <SidebarTrigger
            variant='ghost'
            className='size-8 shrink-0 md:hidden'
          />
          {leftContent}
        </>
      }
      actionsStart={!searchInMenu && search}
      mobileContent={searchInMenu && search}
      rightContent={
        rightContent ?? (
          <>
            {showConfigDrawer && <ConfigDrawer />}
            {showProfileDropdown && <ProfileDropdown />}
          </>
        )
      }
    />
  )
}
