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
import { ArrowUpRight, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'

import { PicoMark } from '@/components/brand/pico-mark'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useLayout } from '@/context/layout-provider'
import { useSidebarView } from '@/hooks/use-sidebar-view'
import { MOTION_TRANSITION, MOTION_VARIANTS } from '@/lib/motion'

import { NavGroup } from './nav-group'
import { SidebarViewHeader } from './sidebar-view-header'

export function AppSidebar() {
  const { t } = useTranslation()
  const { state, setOpenMobile, toggleSidebar } = useSidebar()
  const { collapsible, variant } = useLayout()
  const { key, view, navGroups } = useSidebarView()
  const shouldReduce = useReducedMotion()
  const isCollapsed = state === 'collapsed'
  const toggleLabel = isCollapsed ? t('Expand sidebar') : t('Collapse sidebar')

  return (
    <Sidebar
      collapsible={collapsible}
      variant={variant}
      className='pico-console-sidebar'
    >
      {/* Desktop sidebar collapse/expand control lives inside the sidebar itself */}
      <SidebarHeader className='hidden flex-row items-center justify-end px-2 pt-2.5 pb-0 group-data-[collapsible=icon]:justify-center md:flex'>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type='button'
                variant='ghost'
                size='icon-sm'
                onClick={toggleSidebar}
                aria-label={toggleLabel}
                className='text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground size-7 rounded-lg transition-colors'
              />
            }
          >
            {isCollapsed ? (
              <PanelLeftOpen className='size-4' aria-hidden='true' />
            ) : (
              <PanelLeftClose className='size-4' aria-hidden='true' />
            )}
          </TooltipTrigger>
          <TooltipContent side='right'>{toggleLabel}</TooltipContent>
        </Tooltip>
      </SidebarHeader>

      {view && <SidebarViewHeader view={view} />}

      <SidebarContent className='pico-sidebar-content pt-1 pb-2'>
        <AnimatePresence mode='wait' initial={false}>
          <motion.div
            key={key}
            initial={
              shouldReduce ? false : MOTION_VARIANTS.sidebarSlide.initial
            }
            animate={MOTION_VARIANTS.sidebarSlide.animate}
            exit={shouldReduce ? undefined : MOTION_VARIANTS.sidebarSlide.exit}
            transition={MOTION_TRANSITION.fast}
            className='flex flex-col'
          >
            {navGroups.map((props) => (
              <NavGroup key={props.id || props.title} {...props} />
            ))}
          </motion.div>
        </AnimatePresence>
      </SidebarContent>

      <SidebarFooter className='pico-sidebar-footer'>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size='lg'
              tooltip={t('Explore models')}
              aria-label={t('Explore models')}
              className='pico-model-link'
              render={
                <Link to='/pricing' onClick={() => setOpenMobile(false)} />
              }
            >
              <PicoMark animated={false} className='size-8 shrink-0' />
              <span className='min-w-0 flex-1 group-data-[collapsible=icon]:hidden'>
                <span className='block truncate text-xs font-semibold'>
                  {t('Explore models')}
                </span>
                <span className='text-muted-foreground mt-0.5 block truncate text-[10px]'>
                  {t('Compare model pricing')}
                </span>
              </span>
              <ArrowUpRight
                className='size-3.5 group-data-[collapsible=icon]:hidden'
                aria-hidden='true'
              />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
