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
import { useRouterState } from '@tanstack/react-router'

import { CommandMenu } from '@/components/command-menu'
import { LakeBackdrop } from '@/components/lake/LakeBackdrop'
import { AnimatedOutlet } from '@/components/page-transition'
import { SkipToMain } from '@/components/skip-to-main'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { LayoutProvider } from '@/context/layout-provider'
import { SearchProvider } from '@/context/search-provider'
import { useTheme } from '@/context/theme-provider'
import { getCookie } from '@/lib/cookies'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

import '@/styles/pico-console.css'
import '@/styles/lake-console.css'
import '@/styles/lake-workspace.css'

import { AppHeader } from './app-header'
import { AppSidebar } from './app-sidebar'

type AuthenticatedLayoutProps = {
  children?: React.ReactNode
}

const lakeSections: Record<string, string> = {
  '/dashboard/overview': 'overview',
  '/dashboard/models': 'analytics',
  '/dashboard/flow': 'analytics',
  '/dashboard/users': 'analytics',
  '/keys': 'keys',
  '/usage-logs/common': 'usage',
  '/usage-logs/drawing': 'tasks',
  '/usage-logs/task': 'tasks',
  '/wallet': 'wallet',
  '/profile': 'profile',
  '/security': 'security',
  '/usage-logs/audit': 'audit',
  '/channels': 'channels',
  '/models': 'models',
  '/users': 'users',
  '/redemption-codes': 'redemptions',
  '/subscriptions': 'subscriptions',
  '/system-info': 'system-info',
  '/task-plugins': 'plugins',
  '/system-settings': 'settings',
}

export function AuthenticatedLayout(props: AuthenticatedLayoutProps) {
  const section = useRouterState({
    select: (state) => {
      const path = state.location.pathname.replace(/\/$/, '')
      return lakeSections[path] ?? lakeSections[`/${path.split('/')[1]}`]
    },
  })
  const { resolvedTheme } = useTheme()
  const defaultOpen = getCookie('sidebar_state') !== 'false'
  const signedIn = useAuthStore((s) => !!s.auth.user)
  // Unmount pages on sign-out, otherwise their queries refetch and toast "Session expired!" / "invalid access token"
  if (!signedIn) return null

  return (
    <LayoutProvider>
      <SearchProvider>
        <SidebarProvider
          defaultOpen={defaultOpen}
          className={cn(
            'pico-console flex-col',
            section && 'lake-console',
            section && section !== 'overview' && 'lake-workspace'
          )}
          data-workspace={section}
        >
          {section && (
            <LakeBackdrop consoleView dark={resolvedTheme === 'dark'} />
          )}
          <SkipToMain />
          <AppHeader lake={Boolean(section)} />
          <div className='flex min-h-0 w-full flex-1 md:pr-2 md:pb-2'>
            <AppSidebar />
            <SidebarInset
              className={cn(
                'pico-console-surface @container/content',
                'h-[calc(100svh-var(--app-header-height,0px))] md:h-[calc(100svh-var(--app-header-height,0px)-0.5rem)]',
                'min-h-0 overflow-hidden md:rounded-2xl',
                'peer-data-[variant=inset]:h-[calc(100svh-var(--app-header-height,0px)-(var(--spacing)*4))]'
              )}
            >
              {props.children ?? <AnimatedOutlet />}
            </SidebarInset>
          </div>
        </SidebarProvider>
        <CommandMenu />
      </SearchProvider>
    </LayoutProvider>
  )
}
