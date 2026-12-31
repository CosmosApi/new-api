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
import { Eye, EyeOff } from 'lucide-react'
import { Reorder } from 'motion/react'
import { useTranslation } from 'react-i18next'

import { AutoGroupOrderItem } from '@/components/auto-group-order-item'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { topVendorIds, vendorStyle } from '@/features/pricing/lib/catalog'
import type { CatalogOrder } from '@/features/pricing/types'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'
import { getLobeIcon } from '@/lib/lobe-icon'

import type { CatalogSettings } from '../catalog-order-api'
import { GroupPreview, VendorPreview } from './catalog-order-preview'

type Props = {
  catalog: CatalogSettings
  order: CatalogOrder
  change: (next: CatalogOrder) => void
}

function move<T>(items: T[], index: number, direction: 'up' | 'down') {
  const to = index + (direction === 'up' ? -1 : 1)
  if (to < 0 || to >= items.length) return items
  const next = [...items]
  next.splice(to, 0, ...next.splice(index, 1))
  return next
}

function GroupOrder({ id, order, change }: Props & { id: number }) {
  const items = order.groups[id]
  if (items.length < 2) return null
  function update(next: string[]) {
    change({ ...order, groups: { ...order.groups, [id]: next } })
  }
  return (
    <Reorder.Group
      axis='y'
      values={items}
      onReorder={update}
      className='mt-2 grid gap-1 border-s ps-2 sm:ms-6'
    >
      {items.map((group, index) => (
        <AutoGroupOrderItem
          key={group}
          group={group}
          index={index}
          count={items.length}
          onMove={(i, dir) => update(move(items, i, dir))}
        />
      ))}
    </Reorder.Group>
  )
}

function VendorOrder(props: Props & { top: boolean }) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const { order, change, top, catalog } = props
  const ids = top ? topVendorIds(order) : order.series
  const locked = top && order.follow
  function update(next: number[]) {
    if (!locked) change({ ...order, [top ? 'top' : 'series']: next })
  }
  return (
    <Reorder.Group
      axis='y'
      values={ids.map(String)}
      onReorder={(values) => update(values.map(Number))}
      className='grid gap-2'
    >
      {ids.map((id, index) => {
        const vendor = catalog.vendors[id]
        const name = vendor?.name ?? t('Other')
        const family = t('{{family}} series', {
          family: vendorStyle(name).family,
        })
        const hidden = order.hidden.includes(id)
        return (
          <AutoGroupOrderItem
            key={id}
            value={String(id)}
            locked={locked}
            group={top ? name : family}
            index={index}
            count={ids.length}
            leading={
              <>
                <span className='text-muted-foreground hidden w-5 text-xs tabular-nums sm:block'>
                  {formatNumber(index + 1, locale)}
                </span>
                {getLobeIcon(vendor?.icon ?? '', 18)}
              </>
            }
            onMove={(i, dir) => update(move(ids, i, dir))}
            actions={
              top && (
                <Button
                  variant='ghost'
                  size='icon-sm'
                  aria-pressed={!hidden}
                  aria-label={t('Show {{vendor}} in the top filters', {
                    vendor: name,
                  })}
                  onClick={() =>
                    change({
                      ...order,
                      hidden: hidden
                        ? order.hidden.filter((item) => item !== id)
                        : [...order.hidden, id],
                    })
                  }
                >
                  {hidden ? (
                    <EyeOff className='text-muted-foreground' />
                  ) : (
                    <Eye />
                  )}
                </Button>
              )
            }
            childrenBelow={!top && <GroupOrder {...props} id={id} />}
          >
            {top && (
              <span className='text-muted-foreground hidden text-xs sm:inline'>
                {family} · {formatNumber(catalog.counts[id] ?? 0, locale)}
              </span>
            )}
          </AutoGroupOrderItem>
        )
      })}
    </Reorder.Group>
  )
}

export function CatalogOrderEditor(props: Props) {
  const { t } = useTranslation()
  const { order, change } = props
  return (
    <div className='grid gap-4'>
      <VendorPreview {...props} />
      <div className='grid items-start gap-4 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]'>
        <Tabs defaultValue='top' className='min-w-0 gap-3'>
          <TabsList variant='segment' className='w-full'>
            <TabsTrigger value='top'>{t('Top vendor filters')}</TabsTrigger>
            <TabsTrigger value='series'>{t('Sidebar groups')}</TabsTrigger>
          </TabsList>
          <TabsContent value='top' className='space-y-3'>
            <label className='flex items-center gap-2 text-sm'>
              <Switch
                size='sm'
                checked={order.follow}
                onCheckedChange={(follow) => change({ ...order, follow })}
              />
              {t('Follow sidebar series order')}
            </label>
            <p className='text-muted-foreground text-xs'>
              {t(
                'Hiding a vendor only removes its top filter. Its models remain available under All.'
              )}
            </p>
            <VendorOrder {...props} top />
          </TabsContent>
          <TabsContent value='series' className='space-y-3'>
            <p className='text-muted-foreground text-xs'>
              {t('Groups can only be reordered within their series.')}
            </p>
            <VendorOrder {...props} top={false} />
          </TabsContent>
        </Tabs>
        <GroupPreview {...props} />
      </div>
    </div>
  )
}
