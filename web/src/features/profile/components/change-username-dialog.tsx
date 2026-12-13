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

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'

import { Dialog } from '@/components/dialog'
import { Button } from '@/components/ui/button'
import { Form, FormField } from '@/components/ui/form'
import { UsernameField } from '@/features/auth/components/username-field'
import { usernameSchema } from '@/features/auth/constants'
import { SecureVerificationDialog } from '@/features/auth/secure-verification'
import { useAccountSecurity } from '@/features/security/hooks/use-account-security'
import { useAuthStore } from '@/stores/auth-store'

import { changeUsername } from '../api'

const schema = z.object({ username: usernameSchema })

interface ChangeUsernameDialogProps {
  username: string
  onClose: () => void
  onSuccess: () => void
}

export function ChangeUsernameDialog(props: ChangeUsernameDialogProps) {
  const { t } = useTranslation()
  const security = useAccountSecurity()
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { username: props.username },
  })
  const title = t('Change username')
  const submit = async ({ username }: z.infer<typeof schema>) => {
    const result = await security.run(async (signal) => {
      const proof = await security.verify(
        {
          scope: 'account.username.change',
          context: { username },
          description: t('Confirm changing your username to {{username}}.', {
            username,
          }),
        },
        signal
      )
      return changeUsername(username, proof, signal)
    })
    if (!result) return
    const auth = useAuthStore.getState().auth
    if (auth.user) {
      auth.setUser({
        ...auth.user,
        username: result.username,
        display_name: result.display_name,
      })
    }
    toast.success(t('Profile updated successfully'))
    props.onSuccess()
    props.onClose()
  }

  if (security.showVerification) {
    return <SecureVerificationDialog {...security.verificationDialogProps} />
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) props.onClose()
      }}
      title={title}
      description={t(
        'Sign in with your new username or your email after saving.'
      )}
      contentClassName='sm:max-w-md'
      contentHeight='auto'
      footer={
        <>
          <Button variant='outline' onClick={props.onClose}>
            {t('Cancel')}
          </Button>
          <Button
            type='submit'
            form='change-username-form'
            disabled={
              security.pending ||
              form.watch('username').trim() === props.username
            }
          >
            {t('Save')}
          </Button>
        </>
      }
    >
      <Form {...form}>
        <form
          id='change-username-form'
          onSubmit={form.handleSubmit(submit)}
          noValidate
        >
          <FormField
            control={form.control}
            name='username'
            render={({ field }) => (
              <UsernameField field={field} disabled={security.pending} />
            )}
          />
        </form>
      </Form>
    </Dialog>
  )
}
