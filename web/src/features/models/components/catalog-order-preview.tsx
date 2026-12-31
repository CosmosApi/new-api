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
import { ChevronDown, Eye, Layers } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { topVendorIds, vendorStyle } from '@/features/pricing/lib/catalog'
import type { CatalogOrder } from '@/features/pricing/types'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'
import { getLobeIcon } from '@/lib/lobe-icon'

import type { CatalogSettings } from '../catalog-order-api'

type Props = { catalog: CatalogSettings; order: CatalogOrder }

export function VendorPreview({
  catalog,
  order,
  change,
}: Props & { change: (next: CatalogOrder) => void }) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const ids = topVendorIds(order).filter(
    (id) => !order.hidden.includes(id) && catalog.counts[id]
  )
  function move(from: number, to: number) {
    if (order.follow || from === to || !ids.includes(to)) return
    const top = [...order.top]
    const index = top.indexOf(to)
    top.splice(top.indexOf(from), 1)
    top.splice(index, 0, from)
    change({ ...order, top })
  }
  return (
    <section
      className='bg-muted/30 rounded-xl border p-3'
      aria-label={t('Top vendor preview')}
    >
      <h3 className='mb-3 flex items-center gap-2 text-sm font-semibold'>
        <Eye size={16} />
        {t('Top vendor preview')}
      </h3>
      <div aria-live='polite' className='flex flex-wrap items-center gap-2'>
        <span className='border-primary/60 text-primary bg-primary/10 inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-sm'>
          <Layers size={15} />
          {t('All')}
        </span>
        {ids.map((id, index) => {
          const vendor = catalog.vendors[id]
          return (
            <Button
              key={id}
              variant='outline'
              data-vendor-id={id}
              disabled={order.follow}
              className='max-w-full cursor-grab touch-none active:cursor-grabbing disabled:opacity-100'
              aria-label={t('Drag {{group}} to reorder', {
                group: vendor.name,
              })}
              onPointerDown={(event) => {
                if (event.button === 0) {
                  event.currentTarget.setPointerCapture(event.pointerId)
                }
              }}
              onPointerMove={(event) => {
                if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
                  return
                }
                const hit = document
                  .elementFromPoint(event.clientX, event.clientY)
                  ?.closest<HTMLElement>('[data-vendor-id]')
                if (
                  hit &&
                  hit.parentElement === event.currentTarget.parentElement
                ) {
                  move(id, Number(hit.dataset.vendorId))
                }
              }}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
                  return
                }
                event.preventDefault()
                move(id, ids[index + (event.key === 'ArrowRight' ? 1 : -1)])
              }}
            >
              {getLobeIcon(vendor.icon ?? '', 16)}
              <span className='truncate'>{vendor.name}</span>
              <span className='text-muted-foreground text-xs'>
                {formatNumber(catalog.counts[id], locale)}
              </span>
            </Button>
          )
        })}
      </div>
    </section>
  )
}

export function GroupPreview({ catalog, order }: Props) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [closed, setClosed] = useState<number[]>([])
  const total = Object.values(catalog.counts).reduce(
    (sum, count) => sum + count,
    0
  )
  return (
    <section
      aria-label={t('Sidebar preview')}
      className='bg-muted/30 min-w-0 rounded-xl border p-3 md:sticky md:top-0 md:max-h-[54vh] md:overflow-y-auto'
    >
      <h3 className='mb-4 flex flex-wrap items-center gap-2 text-sm font-semibold'>
        <Eye size={16} />
        {t('Sidebar preview')}
        <span className='text-muted-foreground ms-auto text-xs font-normal'>
          {order.follow ? t('Synced') : t('Independent order')}
        </span>
      </h3>
      <div className='border-primary/50 text-primary bg-primary/10 mb-2 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs'>
        <Layers size={15} />
        {t('All groups')}
        <span className='ms-auto'>
          {t('{{total}} models', { total: formatNumber(total, locale) })}
        </span>
      </div>
      <div aria-live='polite'>
        {order.series.map((id) => {
          const vendor = catalog.vendors[id]
          const open = !closed.includes(id)
          return (
            <div className='border-b py-1 last:border-0' key={id}>
              <Button
                variant='ghost'
                className='w-full justify-start'
                aria-expanded={open}
                onClick={() =>
                  setClosed(
                    open ? [...closed, id] : closed.filter((n) => n !== id)
                  )
                }
              >
                {getLobeIcon(vendor?.icon ?? '', 18)}
                <span className='truncate'>
                  {t('{{family}} series', {
                    family: vendorStyle(vendor?.name).family || t('Other'),
                  })}
                </span>
                <span className='text-muted-foreground ms-auto text-xs'>
                  {formatNumber(order.groups[id].length, locale)}
                </span>
                <ChevronDown className={open ? 'rotate-180' : ''} />
              </Button>
              {open && (
                <div className='ms-4 border-s ps-3'>
                  {order.groups[id].map((name) => (
                    <div
                      key={name}
                      className='flex items-center justify-between gap-2 py-1.5 text-xs'
                    >
                      <span className='wrap-anywhere'>{name}</span>
                      <span className='bg-muted text-muted-foreground rounded px-1.5 py-0.5 font-mono'>
                        {(catalog.ratios[name] ?? 1).toFixed(2)}×
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
