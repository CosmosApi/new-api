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
import { Shield, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { TitledCard } from '@/components/ui/titled-card'
import { ChangePasswordDialog } from '@/features/security/components/dialogs/change-password-dialog'
import { DeleteAccountDialog } from '@/features/security/components/dialogs/delete-account-dialog'

import type { UserProfile } from '../types'

interface ProfileSecurityCardProps {
  profile: UserProfile | null
  loading: boolean
  onProfileUpdate: () => void
}

export function ProfileSecurityCard(props: ProfileSecurityCardProps) {
  const { t } = useTranslation()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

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
        <CardContent className='grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5'>
          <Skeleton className='h-28 rounded-xl' />
          <Skeleton className='h-28 rounded-xl' />
        </CardContent>
      </Card>
    )
  }

  if (!props.profile) return null

  const passwordTitle = t(
    props.profile.has_password === false ? 'Set Password' : 'Change Password'
  )
  const passwordDescription = t(
    props.profile.has_password === false
      ? 'Add a password after verifying your identity'
      : 'Update your password to keep your account secure'
  )

  return (
    <>
      <TitledCard
        title={t('Security')}
        description={t('Manage your security settings and account access')}
        icon={<Shield className='h-4 w-4' />}
        iconTone='neutral'
        disableHoverEffect
        className='pico-console-panel rounded-2xl'
      >
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
          <button
            type='button'
            onClick={() => setPasswordOpen(true)}
            onPointerMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect()
              event.currentTarget.style.setProperty(
                '--spot-x',
                `${event.clientX - rect.left}px`
              )
              event.currentTarget.style.setProperty(
                '--spot-y',
                `${event.clientY - rect.top}px`
              )
            }}
            className='pico-spotlight-interactive border-border/80 bg-card/50 hover:border-primary/40 hover:bg-muted/35 focus-visible:ring-ring flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border px-4 py-6 text-center transition-all duration-150 focus-visible:ring-2 focus-visible:outline-none'
          >
            <span className='bg-muted text-foreground/80 flex size-10 items-center justify-center rounded-xl'>
              <Shield className='size-5' aria-hidden='true' />
            </span>
            <span className='text-foreground text-sm font-medium'>
              {passwordTitle}
            </span>
            <span className='text-muted-foreground max-w-xs text-xs'>
              {passwordDescription}
            </span>
          </button>

          <button
            type='button'
            onClick={() => setDeleteOpen(true)}
            onPointerMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect()
              event.currentTarget.style.setProperty(
                '--spot-x',
                `${event.clientX - rect.left}px`
              )
              event.currentTarget.style.setProperty(
                '--spot-y',
                `${event.clientY - rect.top}px`
              )
            }}
            className='pico-spotlight-interactive border-destructive/30 bg-card/50 hover:border-destructive/55 hover:bg-destructive/[0.04] focus-visible:ring-destructive/40 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border px-4 py-6 text-center transition-all duration-150 focus-visible:ring-2 focus-visible:outline-none'
          >
            <span className='bg-destructive/10 text-destructive flex size-10 items-center justify-center rounded-xl'>
              <Trash2 className='size-5' aria-hidden='true' />
            </span>
            <span className='text-destructive text-sm font-medium'>
              {t('Delete Account')}
            </span>
            <span className='text-muted-foreground max-w-xs text-xs'>
              {t('Permanently delete your account and all data')}
            </span>
          </button>
        </div>
      </TitledCard>

      <ChangePasswordDialog
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
        username={props.profile.username}
        hasPassword={props.profile.has_password}
        onSuccess={props.onProfileUpdate}
      />

      <DeleteAccountDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        username={props.profile.username}
      />
    </>
  )
}
