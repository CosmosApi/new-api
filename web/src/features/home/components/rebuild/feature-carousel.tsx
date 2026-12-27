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
import { useEffect, useRef, useState } from 'react'

import { usePublicLanguage } from '@/hooks/use-public-language'

import { cases, surfaces } from './cases'
import { Sculpture } from './sculptures'

const count = cases.length
const paths = [
  'M12 2 22 7.5 12 13 2 7.5Z M2 12l10 5.5L22 12M2 16.5 12 22l10-5.5',
  'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  'M12 2l9 5v10l-9 5-9-5V7z M12 12v10M3 7l9 5 9-5M7.5 4.5l9 5v5',
  'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM6 9l3 3-3 3M12 15h5',
  'M4 12h5q3 0 3-3t3-3h6m-4-4 4 4-4 4M8 12q4 0 4 3t3 3h6m-4-4 4 4-4 4',
  'M12 2 3.5 6v5.5c0 5 5.3 9 8.5 10.5 3.2-1.5 8.5-5.5 8.5-10.5V6zM8.5 12l2.5 2.5 5-5',
  'M5 2h14v20l-3-2-4 2-4-2-3 2zM9 7h6m-6 4h6m-6 4h3',
  'M14 2 4 14h7l-1 8 10-12h-7z',
]
function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden='true'
      viewBox='0 0 24 24'
      stroke='currentColor'
      fill='none'
      strokeWidth='1.8'
      strokeLinecap='round'
      strokeLinejoin='round'
    >
      <path d={path} />
    </svg>
  )
}
function wrap(index: number) {
  return (index + count) % count
}
function Mark({ index }: { index: number }) {
  const lang = usePublicLanguage()
  return (
    <div className='feature-mark'>
      <Icon path={paths[index]} />
      <strong>VOL.0{index + 1}</strong>
      <span>{cases[index][lang].tag}</span>
    </div>
  )
}
export function FeatureCarousel() {
  const lang = usePublicLanguage()
  const zh = lang === 'zh'
  const volumes = cases.map((row) => row[lang])
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(
    () =>
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  )
  const [hover, setHover] = useState(false)
  const [keyboard, setKeyboard] = useState(false)
  const [visible, setVisible] = useState(true)
  const [reading, setReading] = useState(false)
  const [hidden, setHidden] = useState(document.hidden)
  const dialog = useRef<HTMLDialogElement>(null)
  const activeDetails = useRef<HTMLButtonElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const touch = useRef<React.Touch | null>(null)
  const current = volumes[active]
  const move = (step: number) => setActive((i) => wrap(i + step))
  const stopped = paused || hover || reading || hidden || !visible || keyboard
  useEffect(() => {
    const visibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', visibility)
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(([entry]) =>
            setVisible(entry.isIntersecting)
          )
    if (stage.current) observer?.observe(stage.current)
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])
  useEffect(() => {
    if (stopped) return
    const timer = setTimeout(() => move(1), 6000)
    return () => clearTimeout(timer)
  }, [active, stopped])
  const play = zh ? '继续轮播' : 'Play'
  const pause = zh ? '暂停轮播' : 'Pause'
  const prev = zh ? '上一张' : 'Previous card',
    next = zh ? '下一张' : 'Next card'
  function navigate(e: React.KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const index = wrap(active + (e.key === 'ArrowLeft' ? -1 : 1))
    setActive(index)
    if (!reading) {
      e.currentTarget
        .querySelectorAll<HTMLButtonElement>('.steps button')
        [index]?.focus({ preventScroll: true })
    }
  }
  function read() {
    setReading(true)
    dialog.current?.showModal()
  }
  return (
    <>
      <section
        className='feature-deck'
        aria-roledescription={zh ? '轮播' : 'carousel'}
        aria-label={zh ? '使用场景' : 'Use cases'}
        onKeyDown={navigate}
        onFocus={(e) =>
          setKeyboard(
            e.target.matches(':focus-visible') && !e.target.closest('.playback')
          )
        }
        onBlur={() => setKeyboard(false)}
        data-running={!paused && visible && !hidden && !reading}
      >
        <div
          className='tracks'
          ref={stage}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setHover(true)
          }}
          onPointerLeave={() => setHover(false)}
          onTouchStart={(e) => {
            touch.current = e.touches.length === 1 ? e.touches[0] : null
            setHover(true)
          }}
          onTouchCancel={() => {
            setHover(false)
            touch.current = null
          }}
          onTouchEnd={(e) => {
            const start = touch.current
            setHover(false)
            touch.current = null
            if (!start) return
            const dx = e.changedTouches[0].clientX - start.clientX
            const dy = e.changedTouches[0].clientY - start.clientY
            if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
              move(dx < 0 ? 1 : -1)
            }
          }}
        >
          {volumes.map((volume, i) => {
            const pos = wrap(i - active + count / 2) - count / 2
            const front = pos === 0
            return (
              <article
                className={`feature-card ${surfaces[i]}`}
                key={surfaces[i]}
                data-pos={pos}
                title={front ? undefined : volume.title}
                aria-hidden={!front}
                onClick={() => (front ? read() : setActive(i))}
              >
                <div className='feature-info'>
                  <Mark index={i} />
                  <h2>{volume.title}</h2>
                  <p>{volume.badge}</p>
                  <button
                    type='button'
                    className='more'
                    ref={front ? activeDetails : undefined}
                    tabIndex={front ? 0 : -1}
                    aria-haspopup='dialog'
                  >
                    {zh ? '查看详情' : 'Details'}
                    <Icon path='M5 19 19 5M6 5h13v13' />
                  </button>
                </div>
                <div className='feature-art' aria-hidden='true'>
                  <Sculpture type={surfaces[i]} />
                </div>
              </article>
            )
          })}
          <button
            type='button'
            className='step-back'
            aria-label={prev}
            onClick={() => move(-1)}
          >
            <Icon path='M15 5l-7 7 7 7' />
          </button>
          <button
            type='button'
            className='step-next'
            aria-label={next}
            onClick={() => move(1)}
          >
            <Icon path='M9 5l7 7-7 7' />
          </button>
        </div>
        <div className='deck-controls'>
          <div className='steps'>
            {volumes.map((v, i) => (
              <button
                type='button'
                key={surfaces[i]}
                aria-current={active === i}
                aria-label={v.title}
                title={v.title}
                onClick={() => setActive(i)}
              />
            ))}
          </div>
          <button
            type='button'
            className='playback'
            aria-label={paused ? play : pause}
            onClick={() => setPaused(!paused)}
          >
            <Icon
              path={paused ? 'M6 4v16l14-8Z' : 'M5 4h4v16H5zM15 4h4v16h-4z'}
            />
          </button>
        </div>
      </section>
      <dialog
        ref={dialog}
        className={`reader ${surfaces[active]}`}
        aria-labelledby='reader-title'
        onKeyDown={navigate}
        onClose={() => {
          setReading(false)
          // Switching cases in the dialog hides its original trigger.
          if (
            document.activeElement === document.body ||
            dialog.current?.contains(document.activeElement) ||
            stage.current?.contains(document.activeElement)
          ) {
            activeDetails.current?.focus({ preventScroll: true })
          }
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div className='reader-inner'>
          <div className='reader-bar'>
            <Mark index={active} />
            <button
              type='button'
              className='dismiss'
              aria-label={zh ? '关闭详情' : 'Close details'}
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </div>
          <div className='reader-main' key={active} aria-live='polite'>
            <h2 id='reader-title'>{current.title}</h2>
            <strong>{current.badge}</strong>
            <p>{current.body}</p>
            <ul>
              {current.highlights.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className='reader-actions'>
            <button type='button' aria-label={prev} onClick={() => move(-1)}>
              <Icon path='M15 5l-7 7 7 7' />
            </button>
            <button type='button' aria-label={next} onClick={() => move(1)}>
              <Icon path='M9 5l7 7-7 7' />
            </button>
            <a
              href={`#${cases[active].section}`}
              onClick={() => dialog.current?.close()}
            >
              {current.link} ↓
            </a>
          </div>
        </div>
      </dialog>
    </>
  )
}
