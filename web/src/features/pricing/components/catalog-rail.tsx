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
import { ChevronDown, Layers } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { getLobeIcon } from '@/lib/lobe-icon'

import {
  vendorStyle,
  type catalogGroups,
  type CatalogSelection,
} from '../lib/catalog'

export function VendorIcon({ icon }: { icon?: string }) {
  return (
    <span className='prm-logo' aria-hidden>
      {icon ? getLobeIcon(icon, 20) : <Layers size={18} />}
    </span>
  )
}

export function CatalogRail({
  catalog,
  selected,
  select,
}: {
  catalog: ReturnType<typeof catalogGroups>
  selected?: CatalogSelection
  select: (next?: CatalogSelection) => void
}) {
  const { t } = useTranslation()
  const [closed, setClosed] = useState<string[]>([])
  const [railOpen, setRailOpen] = useState(false)
  function pick(next?: CatalogSelection) {
    select(next)
    setRailOpen(false)
  }
  return (
    <aside aria-label={t('Model Group')}>
      <Button
        variant='ghost'
        className='pw-fold'
        aria-expanded={railOpen}
        onClick={() => setRailOpen(!railOpen)}
      >
        <Layers size={15} />
        {t('Model Group')}
        <span>{selected?.group ?? t('All')}</span>
        <ChevronDown size={14} className='prm-chevron' />
      </Button>
      <div className='fc-rail'>
        <div className='fc-heading'>
          <h2>{t('Group index')}</h2>
          <span className='m-muted'>
            {t('{{total}} groups', { total: catalog.count })}
          </span>
        </div>
        <Button
          variant='ghost'
          className='pw-allgroups'
          aria-pressed={!selected}
          onClick={() => pick()}
        >
          <Layers size={16} />
          {t('All groups')}
          <span className='fc-num'>
            {t('{{total}} models', { total: catalog.eligible.length })}
          </span>
        </Button>
        {Array.from(catalog.branches, ([vendor, { icon, groups }]) => {
          const only = catalog.branches.size === 1
          const open = only || !closed.includes(vendor)
          const family = vendorStyle(vendor).family || t('Other')
          const head = (
            <>
              <VendorIcon icon={icon} />
              <b>{t('{{family}} series', { family })}</b>
              <span className='fc-num'>{groups.size}</span>
            </>
          )
          return (
            <div
              className='fc-branch'
              key={vendor}
              data-selected={selected?.vendor === vendor}
            >
              {only ? (
                <div className='fc-sole'>{head}</div>
              ) : (
                <Button
                  variant='ghost'
                  className='pw-branch'
                  aria-expanded={open}
                  onClick={() =>
                    setClosed(
                      open
                        ? [...closed, vendor]
                        : closed.filter((n) => n !== vendor)
                    )
                  }
                >
                  {head}
                  <ChevronDown size={13} className='prm-chevron' />
                </Button>
              )}
              {open && (
                <div className='fc-twigs'>
                  {Array.from(groups, ([group, option]) => {
                    const active =
                      selected?.group === group &&
                      (selected.vendor === undefined ||
                        selected.vendor === vendor)
                    return (
                      <Button
                        variant='ghost'
                        key={group}
                        className='pw-group fc-twig'
                        aria-pressed={active}
                        onClick={() =>
                          pick(active ? undefined : { vendor, group })
                        }
                      >
                        <span className='fc-label'>
                          <b>{option.label}</b>
                          <span className='m-rate'>{option.rate}</span>
                        </span>
                        {active && option.description && (
                          <span className='fc-summary'>
                            {option.description}
                          </span>
                        )}
                      </Button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </aside>
  )
}
