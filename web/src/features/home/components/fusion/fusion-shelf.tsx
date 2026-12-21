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
import { Link } from '@tanstack/react-router'
import { useEffect, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'

import { FusionCover } from './fusion-cover'
import {
  FUSION_VOLUME_PALETTE,
  FUSION_VOLUMES,
  type FusionVolume,
} from './fusion-volumes'

const SLOT_OFFSETS = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7]
const VOLUME_COUNT = FUSION_VOLUMES.length

interface FusionShelfProps {
  isAuthenticated?: boolean
}

function wrapIndex(value: number) {
  return (value + VOLUME_COUNT * 4) % VOLUME_COUNT
}

function tomeTransform(offset: number, mobile: boolean): CSSProperties {
  const spine = mobile ? 34 : 48
  const cover = mobile ? 176 : 228
  let x = 0
  if (offset !== 0) {
    x =
      Math.sign(offset) *
      (cover / 2 + 10 + (Math.abs(offset) - 1) * (spine + 4) + spine / 2)
  }
  let rotate = 18
  if (offset === 0) rotate = -7
  else if (offset < 0) rotate = -18
  const scale = offset === 0 ? 1 : 0.96
  return {
    transform: `translateX(calc(-50% + ${x}px)) rotateY(${rotate}deg) scale(${scale})`,
    zIndex: offset === 0 ? 40 : 20 - Math.abs(offset),
    opacity: Math.abs(offset) > 6 ? 0 : 1,
  }
}

export function FusionShelf(props: FusionShelfProps) {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const [mobile, setMobile] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const volume = FUSION_VOLUMES[index]

  const go = (next: number) => {
    setIndex(wrapIndex(next))
  }

  useEffect(() => {
    const sync = () => setMobile(window.innerWidth < 980)
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const timer = window.setInterval(() => {
      setIndex((current) => wrapIndex(current + 1))
    }, 6000)
    return () => window.clearInterval(timer)
  }, [index])

  useEffect(() => {
    document.body.style.overflow = detailOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [detailOpen])

  const openVolume = (vol: number, offset: number) => {
    if (offset === 0 || vol === index) {
      setDetailOpen(true)
      return
    }
    go(vol)
  }

  return (
    <>
      <div className='shelf' aria-label={t('Interactive 3D capability volumes')}>
        <div className='shelf-stage'>
          {SLOT_OFFSETS.map((offset) => {
            const volIndex = wrapIndex(index + offset)
            const item = FUSION_VOLUMES[volIndex]
            const [bg, fg] = FUSION_VOLUME_PALETTE[item.palette]
            return (
              <button
                key={offset}
                type='button'
                className={[
                  'tome',
                  offset === 0 ? 'is-front' : '',
                  offset < 0 ? 'is-left' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={tomeTransform(offset, mobile)}
                aria-label={t(item.title)}
                onClick={() => openVolume(volIndex, offset)}
              >
                <span
                  className='tome-spine'
                  style={{ background: bg, color: fg }}
                >
                  <strong>{item.spine}</strong>
                  <small>{item.spineSub}</small>
                </span>
                <span className='tome-cover'>
                  <FusionCover
                    volume={item}
                    badge={t(item.badge)}
                    meta={t(item.meta)}
                  />
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div className='shelf-caption'>
        <div className='caption-row'>
          <button
            type='button'
            className='arrow'
            aria-label={t('Previous volume')}
            onClick={() => go(index - 1)}
          >
            <svg width='18' height='10' viewBox='0 0 18 10' fill='none' aria-hidden='true'>
              <path
                d='M5 1L1 5L5 9M1 5H17'
                stroke='currentColor'
                strokeWidth='1.2'
              />
            </svg>
          </button>
          <div className='shelf-copy'>
            <h2>{t(volume.title)}</h2>
            <p className='shelf-meta'>{t(volume.subtitle)}</p>
            <p className='shelf-sub'>{t(volume.badge)}</p>
          </div>
          <button
            type='button'
            className='arrow'
            aria-label={t('Next volume')}
            onClick={() => go(index + 1)}
          >
            <svg width='18' height='10' viewBox='0 0 18 10' fill='none' aria-hidden='true'>
              <path
                d='M13 1L17 5L13 9M17 5H1'
                stroke='currentColor'
                strokeWidth='1.2'
              />
            </svg>
          </button>
        </div>
        <div className='hero-actions'>
          {props.isAuthenticated ? (
            <Link className='hero-console-btn' to='/dashboard'>
              <svg width='14' height='14' viewBox='0 0 14 14' aria-hidden='true'>
                <path fill='currentColor' d='M3.2 1.8v10.4L12.2 7z' />
              </svg>
              {t('Enter Console')}
            </Link>
          ) : (
            <Link className='hero-console-btn' to='/sign-in'>
              <svg width='14' height='14' viewBox='0 0 14 14' aria-hidden='true'>
                <path fill='currentColor' d='M3.2 1.8v10.4L12.2 7z' />
              </svg>
              {t('Enter Console')}
            </Link>
          )}
          <a className='hero-direct-text' href='#apply'>
            {t('Connect an enterprise line')}{' '}
            <span aria-hidden='true'>→</span>
          </a>
          <div className='shelf-progress'>
            <span>
              {String(index + 1).padStart(2, '0')} / 08
            </span>
            <i>
              <b style={{ width: `${((index + 1) / VOLUME_COUNT) * 100}%` }} />
            </i>
          </div>
        </div>
      </div>
      {detailOpen ? (
        <VolumeDetail volume={volume} onClose={() => setDetailOpen(false)} />
      ) : null}
    </>
  )
}

function VolumeDetail(props: { volume: FusionVolume; onClose: () => void }) {
  const { t } = useTranslation()
  return (
    <div className='detail' role='dialog' aria-modal='true' aria-labelledby='fusion-detail-title'>
      <button className='detail-close' type='button' onClick={props.onClose}>
        {t('Close volume / CLOSE')}
      </button>
      <div className='detail-grid'>
        <div>
          <p className='kicker'>{t(props.volume.subtitle)}</p>
          <h2 id='fusion-detail-title'>{t(props.volume.title)}</h2>
          <p className='lead'>{t(props.volume.meta)}</p>
          <p>{t(props.volume.body)}</p>
        </div>
        <ul>
          {props.volume.highlights.map((line) => (
            <li key={line}>{t(line)}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
