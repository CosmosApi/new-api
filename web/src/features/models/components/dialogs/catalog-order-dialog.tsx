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
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { Dialog } from '@/components/dialog'
import { ErrorState } from '@/components/error-state'
import { LoadingState } from '@/components/loading-state'
import { Button } from '@/components/ui/button'
import type { CatalogOrder } from '@/features/pricing/types'

import { fetchCatalogSettings, saveCatalogOrder } from '../../catalog-order-api'
import { vendorsQueryKeys } from '../../lib'
import { CatalogOrderEditor } from '../catalog-order-editor'

export function CatalogOrderDialog({ close }: { close: () => void }) {
  const { t } = useTranslation()
  const client = useQueryClient()
  const queryKey = [...vendorsQueryKeys.all, 'catalog-order']
  const query = useQuery({
    queryKey,
    queryFn: fetchCatalogSettings,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
  const [draft, setDraft] = useState<CatalogOrder>()
  const save = useMutation({
    mutationFn: saveCatalogOrder,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['pricing'] })
      void client.invalidateQueries({ queryKey, refetchType: 'none' })
      toast.success(t('Saved successfully'))
      close()
    },
  })
  const dirty =
    draft && JSON.stringify(draft) !== JSON.stringify(query.data?.order)
  return (
    <Dialog
      open
      title={t('Model catalog order')}
      description={t(
        'Drag the vendor tiles or list handles, or use the arrow buttons.'
      )}
      onOpenChange={(open) => {
        if (!open && !save.isPending) close()
      }}
      contentClassName='sm:max-w-5xl'
      footer={
        <>
          {dirty && (
            <span className='text-muted-foreground me-auto self-center text-xs'>
              {t('Unsaved changes')}
            </span>
          )}
          <Button variant='outline' onClick={close} disabled={save.isPending}>
            {t('Cancel')}
          </Button>
          <Button
            disabled={!dirty || save.isPending || query.isError}
            onClick={() => draft && save.mutate(draft)}
          >
            {t('Save changes')}
          </Button>
        </>
      }
    >
      {query.isPending && <LoadingState />}
      {query.isError && (
        <ErrorState
          title={t('Failed to load vendors')}
          action={
            <Button variant='outline' onClick={() => void query.refetch()}>
              {t('Retry')}
            </Button>
          }
        />
      )}
      {query.data && (
        <div inert={save.isPending}>
          <CatalogOrderEditor
            catalog={query.data}
            order={draft ?? query.data.order}
            change={setDraft}
          />
        </div>
      )}
    </Dialog>
  )
}
