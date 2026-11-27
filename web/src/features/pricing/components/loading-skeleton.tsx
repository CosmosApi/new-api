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
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import { VIEW_MODES, type ViewMode } from '../constants'

export interface LoadingSkeletonProps {
  viewMode?: ViewMode
}

export function LoadingSkeleton(props: LoadingSkeletonProps) {
  return (
    <div aria-busy='true'>
      <div className='border-border/60 mb-7 border-b pb-7 sm:mb-9 sm:pb-8'>
        <div className='flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
          <div className='max-w-2xl space-y-3'>
            <Skeleton className='h-6 w-48 rounded-full' />
            <Skeleton className='h-12 w-64 max-w-full rounded-xl' />
            <Skeleton className='h-5 w-full max-w-xl' />
          </div>
          <Skeleton className='h-[74px] w-full rounded-2xl lg:w-[340px]' />
        </div>
        <Skeleton className='mt-6 h-12 w-full max-w-3xl rounded-2xl' />
        <div className='mt-3.5 flex gap-2 overflow-hidden'>
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton
              key={index}
              className='h-9 w-28 shrink-0 rounded-full'
            />
          ))}
        </div>
      </div>

      <div className='grid gap-5 xl:grid-cols-[272px_minmax(0,1fr)]'>
        <div className='pico-surface-panel hidden self-start rounded-2xl p-4 xl:block'>
          <Skeleton className='mb-4 h-5 w-24' />
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className='flex flex-col gap-3 border-b py-4 last:border-0'
            >
              <Skeleton className='h-4 w-28' />
              <div className='flex flex-wrap gap-2'>
                <Skeleton className='h-7 w-24 rounded-lg' />
                <Skeleton className='h-7 w-20 rounded-lg' />
                <Skeleton className='h-7 w-28 rounded-lg' />
              </div>
            </div>
          ))}
        </div>
        <div className='flex min-w-0 flex-col gap-4'>
          <div className='pico-surface-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3'>
            <Skeleton className='h-7 w-24' />
            <div className='flex flex-wrap gap-2'>
              <Skeleton className='h-8 w-24 rounded-xl' />
              <Skeleton className='h-8 w-32 rounded-xl' />
              <Skeleton className='h-8 w-28 rounded-xl' />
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
            <div className='grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3'>
              {Array.from({ length: 6 }, (_, index) => (
                <Card key={index} className='pico-model-card gap-3.5'>
                  <CardHeader className='flex flex-row gap-3 px-4 pt-1 pb-0'>
                    <Skeleton className='size-11 shrink-0 rounded-xl' />
                    <div className='flex min-w-0 flex-1 flex-col gap-2'>
                      <Skeleton className='h-5 w-40 max-w-full' />
                      <Skeleton className='h-3 w-20' />
                    </div>
                    <Skeleton className='size-7 shrink-0 rounded-lg' />
                  </CardHeader>
                  <CardContent className='flex flex-1 flex-col gap-3 px-4'>
                    <div className='flex flex-col gap-2'>
                      <Skeleton className='h-3.5 w-full' />
                      <Skeleton className='h-3.5 w-4/5' />
                    </div>
                    <div className='pico-model-price-well mt-auto flex flex-col gap-2 rounded-xl p-3'>
                      <Skeleton className='h-4 w-16' />
                      <div className='grid grid-cols-3 gap-3'>
                        <Skeleton className='h-10' />
                        <Skeleton className='h-10' />
                        <Skeleton className='h-10' />
                      </div>
                    </div>
                    <div className='grid grid-cols-2 gap-3'>
                      <Skeleton className='h-4 w-28 max-w-full' />
                      <Skeleton className='h-4 w-28 max-w-full' />
                    </div>
                  </CardContent>
                  <CardFooter className='border-0 bg-transparent px-4 pt-0 pb-3.5'>
                    <div className='border-border/55 flex w-full items-center justify-between gap-3 border-t pt-2.5'>
                      <div className='flex items-start gap-5'>
                        <div className='flex w-24 shrink-0 flex-col gap-1'>
                          <Skeleton className='h-4 w-10' />
                          <div className='flex h-3 items-center justify-between'>
                            {Array.from({ length: 24 }, (_, bar) => (
                              <Skeleton
                                key={bar}
                                className='h-full w-[3px] rounded-xs'
                              />
                            ))}
                          </div>
                        </div>
                        <Skeleton className='h-8 w-6' />
                        <Skeleton className='h-8 w-8' />
                      </div>
                      <Skeleton className='h-7 w-14 rounded-lg' />
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
