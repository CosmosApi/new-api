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
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import { VIEW_MODES, type ViewMode } from '../constants'

export interface LoadingSkeletonProps {
  viewMode?: ViewMode
}

export function LoadingSkeleton(props: LoadingSkeletonProps) {
  return (
    <div aria-busy='true'>
      <div className='border-border/60 mb-6 border-b pb-6 sm:mb-7 sm:pb-7'>
        <div className='flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
          <div className='max-w-2xl space-y-3'>
            <Skeleton className='h-6 w-48 rounded-full' />
            <Skeleton className='h-12 w-64 max-w-full rounded-xl' />
            <Skeleton className='h-5 w-full max-w-xl' />
          </div>
          <Skeleton className='h-[74px] w-full rounded-2xl lg:w-[340px]' />
        </div>
        <Skeleton className='mt-6 h-12 w-full max-w-2xl rounded-2xl' />
        <div className='mt-4 flex flex-wrap gap-2'>
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton
              key={index}
              className='h-9 w-28 shrink-0 rounded-full'
            />
          ))}
        </div>
      </div>

      <div className='flex min-w-0 flex-col gap-4'>
        <div className='pico-surface-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5'>
          <div className='flex flex-wrap gap-2'>
            <Skeleton className='h-8 w-24 rounded-full' />
            <Skeleton className='h-8 w-24 rounded-full' />
            <Skeleton className='h-8 w-24 rounded-full' />
            <Skeleton className='h-8 w-24 rounded-full' />
          </div>
          <div className='flex flex-wrap gap-2'>
            <Skeleton className='h-8 w-24 rounded-full' />
            <Skeleton className='h-8 w-28 rounded-full' />
          </div>
        </div>

        {props.viewMode === VIEW_MODES.TABLE ? (
          <div className='pico-surface-panel overflow-hidden rounded-2xl'>
            {Array.from({ length: 10 }, (_, index) => (
              <div
                key={index}
                className='flex gap-4 border-b p-4 last:border-0'
              >
                <Skeleton className='h-5 w-40 max-w-full' />
                <Skeleton className='h-5 flex-1' />
                <Skeleton className='h-5 w-20' />
              </div>
            ))}
          </div>
        ) : (
          <div className='grid grid-cols-1 gap-3'>
            {Array.from({ length: 7 }, (_, index) => (
              <Card
                key={index}
                className='pico-model-card pico-model-strip gap-0 py-0'
              >
                <div className='grid grid-cols-1 items-center gap-4 px-5 py-4 lg:grid-cols-[minmax(250px,1.95fr)_minmax(165px,1.05fr)_minmax(240px,1.4fr)_minmax(235px,1.15fr)_auto] lg:gap-5'>
                  <div className='flex items-start gap-3.5'>
                    <Skeleton className='size-10 shrink-0 rounded-xl' />
                    <div className='min-w-0 flex-1 space-y-2'>
                      <Skeleton className='h-4 w-44 max-w-full' />
                      <Skeleton className='h-3 w-28' />
                      <Skeleton className='h-3 w-64 max-w-full' />
                    </div>
                  </div>
                  <div className='space-y-1.5'>
                    <Skeleton className='h-4 w-32' />
                    <Skeleton className='h-4 w-24' />
                  </div>
                  <Skeleton className='h-14 w-full rounded-xl' />
                  <Skeleton className='h-10 w-full rounded-lg' />
                  <Skeleton className='h-8 w-16 rounded-full' />
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
