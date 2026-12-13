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
import { Dice5 } from 'lucide-react'
import type { ControllerRenderProps } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

function suggestUsername() {
  const colors = [
    'Azure',
    'Jade',
    'Amber',
    'Coral',
    'Mint',
    'Blue',
    'Indigo',
    'Silver',
  ]
  const names = [
    'Lake',
    'Pine',
    'Finch',
    'Otter',
    'Fern',
    'Fox',
    'Cloud',
    'Dawn',
  ]
  const [a, b, suffix] = crypto.getRandomValues(new Uint32Array(3))
  return (
    colors[a % colors.length] +
    names[b % names.length] +
    String(suffix % 1000000).padStart(6, '0')
  )
}

interface UsernameFieldProps {
  field: Pick<
    ControllerRenderProps<{ username: string }, 'username'>,
    'name' | 'ref' | 'value' | 'onBlur' | 'onChange'
  >
  disabled: boolean
}

export function UsernameField(props: UsernameFieldProps) {
  const { t } = useTranslation()
  return (
    <FormItem>
      <FormLabel>{t('Username')}</FormLabel>
      <div className='lake-code-row flex gap-2'>
        <FormControl>
          <Input
            {...props.field}
            autoComplete='username'
            autoCapitalize='none'
            spellCheck={false}
            readOnly={props.disabled}
            placeholder={t('Enter username')}
          />
        </FormControl>
        <Button
          type='button'
          variant='outline'
          disabled={props.disabled}
          aria-label={t('Generate username')}
          onClick={() => props.field.onChange(suggestUsername())}
        >
          <Dice5 aria-hidden />
          {t('Generate randomly')}
        </Button>
      </div>
      <FormMessage />
    </FormItem>
  )
}
