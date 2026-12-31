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
import { Activity, Lock, Route } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ThemeSwitch } from '@/components/theme-switch'
import { FusionWordmark } from '@/features/home/components/fusion/fusion-wordmark'
import { usePublicLanguage } from '@/hooks/use-public-language'

import { AuthMesh } from './auth-mesh'

type AuthLayoutProps = {
  account?: boolean
  children: React.ReactNode
}

function AccountBrand() {
  const [year] = useState(() => new Date().getFullYear())
  const zh = usePublicLanguage() === 'zh'
  return (
    <>
      <div className='pico-auth-hero' data-auth-visual>
        <h2>
          {zh ? (
            <>
              让好模型，
              <br />
              成为个人和团队的日常。
            </>
          ) : (
            <>
              Make great models
              <br />
              part of every day.
            </>
          )}
        </h2>
        <p>
          {zh
            ? '一个账户，管理模型接入、调用用量与团队协作。'
            : 'Manage model access, usage and teamwork in one account.'}
        </p>
        <div className='account-status'>
          <i aria-hidden />
          picorouter.com
        </div>
      </div>
      <div className='account-legal' data-auth-visual>
        <span>© {year} Pico Router</span>
        <Link to='/user-agreement'>{zh ? '用户协议' : 'Terms'}</Link>
        <Link to='/privacy-policy'>{zh ? '隐私政策' : 'Privacy'}</Link>
      </div>
    </>
  )
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3
}

export function AuthLayout({ children, account = false }: AuthLayoutProps) {
  const { t } = useTranslation()
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const brands = [...root.querySelectorAll<HTMLElement>('[data-auth-brand]')]
    const visuals = [
      ...root.querySelectorAll<HTMLElement>('[data-auth-visual]'),
    ]
    const contents = [
      ...root.querySelectorAll<HTMLElement>('[data-auth-content]'),
    ]
    const frames: number[] = []

    const prepare = (el: HTMLElement, x: number, y: number) => {
      el.style.opacity = '0'
      el.style.visibility = 'hidden'
      el.style.transform = `translate(${x}px, ${y}px)`
    }

    brands.forEach((el) => prepare(el, 0, -12))
    visuals.forEach((el) => prepare(el, 0, 22))
    contents.forEach((el) => prepare(el, 18, 0))

    const run = (
      el: HTMLElement,
      delay: number,
      duration: number,
      fromX: number,
      fromY: number
    ) => {
      const startAt = performance.now() + delay
      const tick = (now: number) => {
        if (now < startAt) {
          frames.push(window.requestAnimationFrame(tick))
          return
        }
        const t = Math.min(1, (now - startAt) / duration)
        const e = easeOutCubic(t)
        el.style.opacity = String(e)
        el.style.visibility = 'inherit'
        el.style.transform = `translate(${fromX * (1 - e)}px, ${fromY * (1 - e)}px)`
        if (t < 1) {
          frames.push(window.requestAnimationFrame(tick))
          return
        }
        el.style.opacity = '1'
        el.style.transform = 'translate(0px, 0px)'
      }
      frames.push(window.requestAnimationFrame(tick))
    }

    brands.forEach((el) => run(el, 0, 400, 0, -12))
    visuals.forEach((el, index) => run(el, 200 + index * 70, 560, 0, 22))
    contents.forEach((el) => run(el, 420, 500, 18, 0))

    return () => {
      frames.forEach((id) => window.cancelAnimationFrame(id))
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className={
        account ? 'pico-auth-gateway pico-account' : 'pico-auth-gateway'
      }
    >
      {!account && <AuthMesh />}
      <div className='pico-auth-guides' aria-hidden>
        <div className='v v1' />
        <div className='v v2' />
        <div className='h h1' />
        <div className='h h2' />
      </div>
      <main className='pico-auth-shell'>
        <section className='pico-auth-brand-panel'>
          <div className={account ? 'account-brand-row' : 'contents'}>
            <Link to='/' className='pico-auth-brand' data-auth-brand>
              <FusionWordmark />
            </Link>
            {account && <ThemeSwitch />}
          </div>
          {account ? (
            <AccountBrand />
          ) : (
            <>
              <div className='pico-auth-hero'>
                <div className='pico-auth-kicker' data-auth-visual>
                  <i aria-hidden />
                  Pico Router / {t('Access gateway')}
                </div>
                <h2 data-auth-visual>
                  {t(
                    'A unified intelligent scheduling platform for enterprise teams'
                  )}
                </h2>
                <p data-auth-visual>
                  {t(
                    'Access your models, usage, and workspace through one secure gateway.'
                  )}
                </p>
                <div className='pico-auth-stats' data-auth-visual>
                  <div className='pico-auth-stat'>
                    <Activity aria-hidden />
                    <div>
                      <p className='label'>{t('Network')}</p>
                      <p className='value'>{t('Online')}</p>
                    </div>
                  </div>
                  <div className='pico-auth-stat'>
                    <Route aria-hidden />
                    <div>
                      <p className='label'>{t('Endpoint')}</p>
                      <p className='value'>picorouter.com</p>
                    </div>
                  </div>
                  <div className='pico-auth-stat'>
                    <Lock aria-hidden />
                    <div>
                      <p className='label'>{t('Session')}</p>
                      <p className='value'>{t('Protected')}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className='pico-auth-foot' data-auth-visual>
                <span>picorouter.com</span>
                <span>OpenAI · Claude · Gemini · DeepSeek</span>
              </div>
            </>
          )}
        </section>
        <section className='pico-auth-form-panel'>
          {!account && (
            <Link
              to='/'
              className='pico-auth-brand pico-auth-mobile-brand'
              data-auth-brand
            >
              <FusionWordmark />
            </Link>
          )}
          <div className='pico-auth-card' data-auth-content>
            <div className='pico-auth-card-head'>
              <div className='pico-auth-session'>
                <i aria-hidden />
                {t('Secure session')}
              </div>
              <span className='pico-auth-code'>PR/AUTH</span>
            </div>
            {children}
          </div>
        </section>
      </main>
    </div>
  )
}
