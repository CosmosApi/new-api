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
import { Link2, Settings } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TitledCard } from '@/components/ui/titled-card'
import { AccountBindings } from '@/features/security/components/account-bindings'

import type { UserProfile } from '../types'
import { LanguagePreferencesCard } from './language-preferences-card'
import { NotificationTab } from './tabs/notification-tab'

interface ProfileSettingsCardProps {
  profile: UserProfile | null
  loading: boolean
  onProfileUpdate: () => void
  quotaRemindEnabled: boolean
  quotaRemindThreshold: number
}

export function ProfileSettingsCard(props: ProfileSettingsCardProps) {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<'bindings' | 'preferences'>(
    'bindings'
  )

  if (props.loading) {
    return (
      <Card
        data-card-hover='false'
        className='pico-console-panel gap-0 overflow-hidden rounded-2xl py-0'
      >
        <CardHeader className='border-b p-4 sm:p-5'>
          <Skeleton className='h-5 w-24' />
          <Skeleton className='mt-1.5 h-4 w-48' />
        </CardHeader>
        <CardContent className='space-y-4 p-4 sm:p-5'>
          <Skeleton className='h-10 w-full rounded-xl' />
          <Skeleton className='h-16 w-full rounded-xl' />
        </CardContent>
      </Card>
    )
  }

  return (
    <TitledCard
      title={t('Settings')}
      description={t('Configure your account preferences and integrations')}
      icon={<Settings className='h-4 w-4' />}
      iconTone='neutral'
      disableHoverEffect
      className='pico-console-panel rounded-2xl'
    >
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === 'bindings' || value === 'preferences') {
            setActiveTab(value)
          }
        }}
        className='space-y-4'
      >
        <TabsList className='bg-muted/60 grid h-10 w-full grid-cols-2 rounded-xl p-1'>
          <TabsTrigger
            value='bindings'
            className='gap-1.5 rounded-lg text-xs font-medium sm:text-sm'
          >
            <Link2 className='size-3.5' aria-hidden='true' />
            {t('Account Bindings')}
          </TabsTrigger>
          <TabsTrigger
            value='preferences'
            className='gap-1.5 rounded-lg text-xs font-medium sm:text-sm'
          >
            <Settings className='size-3.5' aria-hidden='true' />
            {t('Settings & Preferences')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value='bindings' className='mt-0'>
          <AccountBindings
            profile={props.profile}
            onUpdate={props.onProfileUpdate}
          />
        </TabsContent>

        <TabsContent value='preferences' className='mt-0 space-y-5'>
          <LanguagePreferencesCard
            profile={props.profile}
            onProfileUpdate={props.onProfileUpdate}
            embedded
          />
          <NotificationTab
            profile={props.profile}
            onUpdate={props.onProfileUpdate}
            quotaRemindEnabled={props.quotaRemindEnabled}
            quotaRemindThreshold={props.quotaRemindThreshold}
          />
        </TabsContent>
      </Tabs>
    </TitledCard>
  )
}
