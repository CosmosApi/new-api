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
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { hideStaticBoot } from './hide-static-boot'

const BOOT_LEAVE_MS = 1800
const BOOT_HIDE_MS = 2500

function bootStartedAt() {
  const started = (window as Window & { __PICO_BOOT_START__?: number })
    .__PICO_BOOT_START__
  return typeof started === 'number' ? started : Date.now()
}

export function FusionBoot() {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(
    () => !document.querySelector('#pico-static-boot')
  )
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      hideStaticBoot(true)
      setVisible(false)
      return
    }

    const elapsed = Date.now() - bootStartedAt()
    const leaveId = window.setTimeout(
      () => {
        hideStaticBoot()
        setLeaving(true)
      },
      Math.max(0, BOOT_LEAVE_MS - elapsed)
    )
    const hideId = window.setTimeout(
      () => {
        hideStaticBoot(true)
        setVisible(false)
      },
      Math.max(0, BOOT_HIDE_MS - elapsed)
    )
    return () => {
      window.clearTimeout(leaveId)
      window.clearTimeout(hideId)
    }
  }, [])

  if (!visible) return null

  return (
    <div
      className={leaving ? 'pico-fusion-boot leaving' : 'pico-fusion-boot'}
      aria-hidden='true'
    >
      <div>
        <svg className='boot-mark' viewBox='0 0 72 72'>
          <circle cx='36' cy='36' r='22' />
          <path d='M36 10 L40 30 L60 36 L40 42 L36 62 L32 42 L12 36 L32 30 Z' />
        </svg>
        <div className='boot-label'>Pico Router</div>
        <div className='boot-sub'>{t('MODEL GATEWAY')}</div>
      </div>
    </div>
  )
}
