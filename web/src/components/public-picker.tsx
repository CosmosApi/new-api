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
import { ChevronDown, type LucideIcon } from 'lucide-react'

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

type PickOption<T> = {
  value: T
  label: string
  icon?: LucideIcon
  rate?: string
  description?: string
}

export function PublicPicker<T extends number | string>({
  value,
  change,
  options,
  label,
  group,
  prefix,
  active,
  showIcon = true,
  displayLabel,
}: {
  value: T
  change: (next: T) => void
  options: PickOption<T>[]
  label: string
  group?: boolean
  prefix?: string
  active?: boolean
  showIcon?: boolean
  displayLabel?: string
}) {
  const selected = options.find((option) => option.value === value)
  const Icon = selected?.icon
  return (
    <Select<T>
      items={options}
      modal={false}
      value={value}
      onValueChange={(next) => {
        if (next !== null) change(next)
      }}
    >
      <SelectTrigger
        aria-label={label}
        className={cn('prm-pick', group && 'fc-select', active && 'pw-picked')}
      >
        {prefix && <span>{prefix}</span>}
        {showIcon && Icon && (
          <Icon className='prm-glyph' size={14} aria-hidden />
        )}
        <SelectValue className='cv-pick-value'>
          {displayLabel ?? selected?.label}
        </SelectValue>
        <ChevronDown className='prm-chevron' size={14} aria-hidden />
      </SelectTrigger>
      <SelectContent
        portaled
        className={cn('cv-pick-layer cv-pick-menu', group && 'cv-pick-groups')}
        align='start'
        alignItemWithTrigger={false}
        sideOffset={6}
      >
        {options.map(
          ({ value: key, label: name, icon: Glyph, rate, description }) => (
            <SelectItem
              key={key}
              value={key}
              label={name}
              className='cv-pick-option'
              data-icon={Glyph ? '' : undefined}
              data-rate={rate !== undefined ? '' : undefined}
            >
              {Glyph && <Glyph size={15} strokeWidth={1.8} aria-hidden />}
              <span className='cv-pick-name'>{name}</span>
              {rate && <span className='cv-pick-rate'>{rate}</span>}
              {description && (
                <span className='cv-pick-note'>{description}</span>
              )}
            </SelectItem>
          )
        )}
      </SelectContent>
    </Select>
  )
}
