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
import { useQuery } from '@tanstack/react-query'
import { KeyRound } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm, useWatch, type SubmitErrorHandler } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { DateTimePicker } from '@/components/datetime-picker'
import { Dialog } from '@/components/dialog'
import { MultiSelect } from '@/components/multi-select'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { RelatedPolicyLink } from '@/features/system-settings/request-policies/related-policy-link'
import { useStatus } from '@/hooks/use-status'
import { getUserModels, getUserGroups } from '@/lib/api'
import { getCurrencyDisplay, getCurrencyLabel } from '@/lib/currency'
import { handleServerError } from '@/lib/handle-server-error'
import {
  requireServerSuccess,
  translateServerText,
} from '@/lib/server-error-message'

import {
  createApiKey,
  updateApiKey,
  getApiKey,
  getTokenAutoGroups,
} from '../api'
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../constants'
import {
  getApiKeyFormSchema,
  type ApiKeyFormValues,
  getApiKeyFormDefaultValues,
  transformFormDataToPayload,
  transformApiKeyToFormDefaults,
} from '../lib'
import type { ApiKey } from '../types'
import {
  ApiKeyGroupCombobox,
  type ApiKeyGroupOption,
} from './api-key-group-combobox'
import { useApiKeys } from './api-keys-provider'
import { AutoGroupOrderEditor } from './auto-group-order-editor'

type ApiKeyMutateDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow?: ApiKey
}

const EXPIRY_PRESETS = [
  { labelKey: 'Never', months: 0, days: 0, hours: 0 },
  { labelKey: '1 Day', months: 0, days: 1, hours: 0 },
  { labelKey: '7 Days', months: 0, days: 7, hours: 0 },
  { labelKey: '1 Month', months: 1, days: 0, hours: 0 },
] as const

export function ApiKeysMutateDrawer({
  open,
  onOpenChange,
  currentRow,
}: ApiKeyMutateDrawerProps) {
  const { t } = useTranslation()
  const isUpdate = !!currentRow
  const currentRowId = currentRow?.id
  const { triggerRefresh } = useApiKeys()
  const { status, loading: statusLoading } = useStatus()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const initializedTargetRef = useRef<string | null>(null)
  const defaultUseAutoGroup = status?.default_use_auto_group === true

  const { data: modelsData } = useQuery({
    queryKey: ['user-models'],
    queryFn: async () => requireServerSuccess(await getUserModels()),
    enabled: open,
    staleTime: 0,
  })

  const {
    data: groupsData,
    isFetched: groupsFetched,
    isFetching: groupsFetching,
  } = useQuery({
    queryKey: ['user-groups'],
    queryFn: async () => requireServerSuccess(await getUserGroups()),
    enabled: open,
    staleTime: 0,
  })

  const {
    data: apiKeyData,
    isFetched: apiKeyFetched,
    isFetching: apiKeyFetching,
  } = useQuery({
    queryKey: ['api-key', currentRowId],
    queryFn: async () =>
      requireServerSuccess(await getApiKey(currentRowId ?? 0)),
    enabled: open && isUpdate && currentRowId !== undefined,
    staleTime: 0,
  })

  const {
    data: autoGroupsData,
    isFetched: autoGroupsFetched,
    isFetching: autoGroupsFetching,
  } = useQuery({
    queryKey: ['token-auto-groups'],
    queryFn: async () => requireServerSuccess(await getTokenAutoGroups()),
    enabled: open,
    staleTime: 0,
  })

  const modelOptions = useMemo(
    () => (modelsData?.data || []).map((m) => ({ label: m, value: m })),
    [modelsData]
  )
  const groups = useMemo<ApiKeyGroupOption[]>(
    () =>
      Object.entries(groupsData?.data || {}).map(([key, info]) => ({
        value: key,
        label: key,
        desc: info.desc ? translateServerText(t, info.desc) : key,
        ratio: info.ratio,
      })),
    [groupsData, t]
  )
  const backendHasAuto = groups.some((g) => g.value === 'auto')
  const availableAutoGroupNames = useMemo(
    () => groups.filter((group) => group.value !== 'auto').map((g) => g.value),
    [groups]
  )
  const globalAutoGroups = useMemo(() => {
    const available = new Set(availableAutoGroupNames)
    return (autoGroupsData?.data?.groups || []).filter((group) =>
      available.has(group)
    )
  }, [autoGroupsData, availableAutoGroupNames])
  const globalAutoGroupOptions = useMemo(() => {
    const groupsByValue = new Map(groups.map((group) => [group.value, group]))
    return globalAutoGroups.flatMap((group) => {
      const option = groupsByValue.get(group)
      return option ? [option] : []
    })
  }, [globalAutoGroups, groups])
  const maxAutoGroups =
    Number.isInteger(autoGroupsData?.data?.max_count) &&
    Number(autoGroupsData?.data?.max_count) > 0
      ? Number(autoGroupsData?.data?.max_count)
      : 5
  const schema = useMemo(
    () => getApiKeyFormSchema(t, maxAutoGroups),
    [t, maxAutoGroups]
  )

  const form = useForm<ApiKeyFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getApiKeyFormDefaultValues(defaultUseAutoGroup),
  })

  const formTarget =
    isUpdate && currentRow ? `update:${currentRow.id}` : 'create'
  const isFormInitialized =
    open &&
    groupsFetched &&
    !groupsFetching &&
    autoGroupsFetched &&
    !autoGroupsFetching &&
    (isUpdate
      ? apiKeyFetched &&
        !apiKeyFetching &&
        Boolean(apiKeyData?.success && apiKeyData.data)
      : !statusLoading)

  useEffect(() => {
    if (!open) {
      form.reset(
        getApiKeyFormDefaultValues(defaultUseAutoGroup && backendHasAuto)
      )
      initializedTargetRef.current = null
      return
    }
    if (!isFormInitialized || initializedTargetRef.current === formTarget) {
      return
    }
    if (isUpdate && currentRow && apiKeyData?.success && apiKeyData.data) {
      form.reset(
        transformApiKeyToFormDefaults(
          apiKeyData.data,
          availableAutoGroupNames,
          maxAutoGroups
        )
      )
      initializedTargetRef.current = formTarget
      return
    }
    form.reset(
      getApiKeyFormDefaultValues(defaultUseAutoGroup && backendHasAuto)
    )
    initializedTargetRef.current = formTarget
  }, [
    open,
    isFormInitialized,
    formTarget,
    isUpdate,
    currentRow,
    form,
    defaultUseAutoGroup,
    backendHasAuto,
    apiKeyData,
    availableAutoGroupNames,
    maxAutoGroups,
  ])

  const selectedGroup = useWatch({ control: form.control, name: 'group' })

  useEffect(() => {
    if (groups.length === 0) return
    const currentGroup = selectedGroup
    if (currentGroup && !groups.some((g) => g.value === currentGroup)) {
      const fallback =
        groups.find((g) => g.value === 'default')?.value ??
        groups[0]?.value ??
        ''
      form.setValue('group', fallback)
      if (currentGroup === 'auto') {
        form.setValue('auto_groups', [])
        form.setValue('auto_groups_mode', 'inherit')
        form.setValue('cross_group_retry', false)
      }
    }
  }, [groups, form, selectedGroup])

  const onSubmit = async (data: ApiKeyFormValues) => {
    setIsSubmitting(true)
    try {
      const basePayload = transformFormDataToPayload(data)

      if (isUpdate && currentRow) {
        const result = await updateApiKey({
          ...basePayload,
          id: currentRow.id,
        })
        if (result.success) {
          toast.success(t(SUCCESS_MESSAGES.API_KEY_UPDATED))
          onOpenChange(false)
          triggerRefresh()
        } else {
          handleServerError(result, t(ERROR_MESSAGES.UPDATE_FAILED))
        }
      } else {
        const count = data.tokenCount || 1
        let successCount = 0

        for (let i = 0; i < count; i++) {
          const result = await createApiKey({
            ...basePayload,
            name:
              i === 0 && data.name
                ? data.name
                : `${data.name || 'default'}-${Math.random().toString(36).slice(2, 8)}`,
          })
          if (result.success) {
            successCount++
          } else {
            handleServerError(result, t(ERROR_MESSAGES.CREATE_FAILED))
            break
          }
        }

        if (successCount > 0) {
          toast.success(
            t('Successfully created {{count}} API Key(s)', {
              count: successCount,
            })
          )
          onOpenChange(false)
          triggerRefresh()
        }
      }
    } catch (error) {
      handleServerError(error, t(ERROR_MESSAGES.UNEXPECTED))
    } finally {
      setIsSubmitting(false)
    }
  }

  const onInvalid: SubmitErrorHandler<ApiKeyFormValues> = () => {
    toast.error(t('Please fix the highlighted fields before saving'))
  }

  const { meta: currencyMeta } = getCurrencyDisplay()
  const currencyLabel = getCurrencyLabel()
  const tokensOnly = currencyMeta.kind === 'tokens'
  const quotaLabel = t('Quota ({{currency}})', { currency: currencyLabel })
  const quotaPlaceholder = tokensOnly
    ? t('Enter quota in tokens')
    : t('Enter quota in {{currency}}', { currency: currencyLabel })
  const autoGroupsMode = useWatch({
    control: form.control,
    name: 'auto_groups_mode',
  })
  const unlimitedQuota = useWatch({
    control: form.control,
    name: 'unlimited_quota',
  })

  const dialogTitle = (
    <span className='flex items-center gap-2.5'>
      <span className='bg-primary/10 text-primary border-primary/20 flex size-8 shrink-0 items-center justify-center rounded-xl border'>
        <KeyRound className='size-4' aria-hidden='true' />
      </span>
      <span>{isUpdate ? t('Update API Key') : t('Create API Key')}</span>
    </span>
  )

  const dialogFooter = (
    <>
      <Button
        type='button'
        variant='outline'
        onClick={() => onOpenChange(false)}
        className='w-full sm:w-auto'
      >
        {t('Close')}
      </Button>
      <Button
        type='button'
        onClick={() => void form.handleSubmit(onSubmit, onInvalid)()}
        disabled={!isFormInitialized || isSubmitting}
        className='w-full sm:w-auto'
      >
        {isSubmitting ? t('Saving...') : t('Save changes')}
      </Button>
    </>
  )

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={dialogTitle}
      description={
        isUpdate
          ? t('Update the API key by providing necessary info.')
          : t('Add a new API key by providing necessary info.')
      }
      contentClassName='max-h-[90vh] sm:max-w-xl'
      headerClassName='border-b border-border/60 pb-4'
      bodyClassName='py-1'
      footerClassName='border-t border-border/60 pt-4 sm:pt-4'
      footer={dialogFooter}
    >
      <Form {...form}>
        <form
          id='api-key-form'
          onSubmit={(event) =>
            void form.handleSubmit(onSubmit, onInvalid)(event)
          }
          aria-busy={!isFormInitialized}
          inert={!isFormInitialized || isSubmitting ? true : undefined}
          className='space-y-4'
        >
          {/* Primary identity & routing row */}
          <div className='grid grid-cols-1 items-start gap-4 sm:grid-cols-2'>
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('Name')}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t('Enter a name')} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='group'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('Group')}</FormLabel>
                  <FormControl>
                    <ApiKeyGroupCombobox
                      options={groups}
                      value={field.value}
                      onValueChange={(group) => {
                        field.onChange(group)
                        if (group === 'auto') {
                          form.setValue('cross_group_retry', true, {
                            shouldDirty: true,
                          })
                          return
                        }
                        form.setValue('cross_group_retry', false, {
                          shouldDirty: true,
                        })
                      }}
                      placeholder={t('Select a group')}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {selectedGroup === 'auto' && (
            <div className='border-border/70 bg-muted/25 space-y-4 rounded-xl border p-4'>
              <FormField
                control={form.control}
                name='auto_groups'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('Auto group order')}</FormLabel>
                    <FormDescription>
                      {t('Choose and order the groups this API key will try.')}
                    </FormDescription>
                    <FormControl>
                      <AutoGroupOrderEditor
                        value={field.value}
                        mode={autoGroupsMode}
                        options={groups}
                        globalOptions={globalAutoGroupOptions}
                        maxCount={maxAutoGroups}
                        onChange={(value) => {
                          form.setValue('auto_groups_mode', value.mode, {
                            shouldDirty: true,
                            shouldValidate: false,
                          })
                          form.setValue(
                            'auto_groups',
                            value.groups.slice(0, maxAutoGroups),
                            {
                              shouldDirty: true,
                              shouldValidate: true,
                            }
                          )
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='cross_group_retry'
                render={({ field }) => (
                  <FormItem className='border-border/60 flex flex-row items-center justify-between gap-4 border-t pt-3.5'>
                    <div className='flex flex-col gap-0.5'>
                      <FormLabel className='text-sm'>
                        {t('Cross-group retry')}
                      </FormLabel>
                      <FormDescription className='text-xs'>
                        {t(
                          'When enabled, if channels in the current group fail, it will try channels in the next group in order.'
                        )}
                        <RelatedPolicyLink section='routing' />
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={!!field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          )}

          {/* Quota panel */}
          <div className='key-quota-panel border-border/70 bg-muted/20 grid items-start gap-3.5 rounded-xl border p-4 sm:grid-cols-2'>
            <FormField
              control={form.control}
              name='unlimited_quota'
              render={({ field }) => (
                <FormItem className='flex flex-row items-center justify-between gap-4'>
                  <div className='flex flex-col gap-0.5'>
                    <FormLabel className='text-sm'>
                      {t('Unlimited Quota')}
                    </FormLabel>
                    <FormDescription className='text-xs'>
                      {t('Enable unlimited quota for this API key')}
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className='min-w-0'>
              <FormField
                control={form.control}
                name='remain_quota_dollars'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{quotaLabel}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type='number'
                        disabled={unlimitedQuota}
                        value={unlimitedQuota ? '' : (field.value ?? '')}
                        step={tokensOnly ? 1 : 0.01}
                        placeholder={
                          unlimitedQuota ? t('Unlimited') : quotaPlaceholder
                        }
                        onChange={(e) =>
                          field.onChange(Number.parseFloat(e.target.value) || 0)
                        }
                      />
                    </FormControl>
                    <FormDescription className='sr-only'>
                      {tokensOnly
                        ? t('Enter the quota amount in tokens')
                        : t('Enter the quota amount in {{currency}}', {
                            currency: currencyLabel,
                          })}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Expiration time */}
          <FormField
            control={form.control}
            name='expired_time'
            render={({ field }) => (
              <FormItem>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <FormLabel>{t('Expiration Time')}</FormLabel>
                  <div className='flex flex-wrap items-center gap-1'>
                    {EXPIRY_PRESETS.map((preset) => (
                      <Button
                        key={preset.labelKey}
                        type='button'
                        variant='outline'
                        size='xs'
                        className='h-6 rounded-full px-2.5 text-xs font-normal'
                        onClick={() => {
                          if (
                            preset.months === 0 &&
                            preset.days === 0 &&
                            preset.hours === 0
                          ) {
                            form.setValue('expired_time', null)
                            return
                          }
                          const next = new Date()
                          next.setMonth(next.getMonth() + preset.months)
                          next.setDate(next.getDate() + preset.days)
                          next.setHours(next.getHours() + preset.hours)
                          form.setValue('expired_time', next)
                        }}
                      >
                        {t(preset.labelKey)}
                      </Button>
                    ))}
                  </div>
                </div>
                <FormControl>
                  <DateTimePicker
                    value={field.value ?? undefined}
                    onChange={(date) => field.onChange(date ?? null)}
                    placeholder={t('Never expires')}
                    className='min-w-0 [&_input[type=time]]:w-24 sm:[&_input[type=time]]:w-32'
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Optional model restriction */}
          <FormField
            control={form.control}
            name='model_limits'
            render={({ field }) => (
              <FormItem>
                <div className='flex items-center justify-between gap-2'>
                  <FormLabel>{t('Model Limits')}</FormLabel>
                  <span className='bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[11px] font-medium'>
                    {t('Optional')}
                  </span>
                </div>
                <FormControl>
                  <MultiSelect
                    options={modelOptions}
                    selected={field.value}
                    onChange={field.onChange}
                    placeholder={t('Select models (empty for allow all)')}
                  />
                </FormControl>
                <FormDescription className='text-xs'>
                  {t('Limit which models can be used with this key')}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {!isUpdate && (
            <FormField
              control={form.control}
              name='tokenCount'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('Quantity')}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type='number'
                      min='1'
                      placeholder={t('Number of keys to create')}
                      onChange={(e) =>
                        field.onChange(Number.parseInt(e.target.value, 10) || 1)
                      }
                    />
                  </FormControl>
                  <FormDescription className='text-xs'>
                    {t(
                      'Create multiple API keys at once (random suffix will be added to names)'
                    )}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </form>
      </Form>
    </Dialog>
  )
}
