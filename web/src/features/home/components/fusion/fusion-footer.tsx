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
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { Footer } from '@/components/layout/components/footer'
import { useStatus } from '@/hooks/use-status'
import { useSystemConfig } from '@/hooks/use-system-config'

import { useBrandName } from '../../hooks'
import { fusionDelay } from './fusion-delay'
import { FusionWordmark } from './fusion-wordmark'

interface FusionFooterProps {
  isAuthenticated?: boolean
}

function polar(radius: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180
  return [500 + radius * Math.cos(rad), 500 + radius * Math.sin(rad)]
}

function tick(r1: number, r2: number, deg: number, className: string) {
  const [x1, y1] = polar(r1, deg)
  const [x2, y2] = polar(r2, deg)
  return (
    <line
      key={`${className}-${deg}`}
      className={className}
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
    />
  )
}

export function FusionFooter(props: FusionFooterProps) {
  const { t } = useTranslation()
  const brandName = useBrandName()
  const { status } = useStatus()
  const { footerHtml } = useSystemConfig()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const footerRef = useRef<HTMLElement>(null)
  const year = new Date().getFullYear()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let stars: { x: number; y: number; r: number; a: number; s: number }[] = []

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(rect.width * devicePixelRatio))
      canvas.height = Math.max(1, Math.floor(rect.height * devicePixelRatio))
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
      stars = Array.from({ length: 90 }, () => ({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height,
        r: Math.random() * 1.2 + 0.2,
        a: Math.random() * 0.5 + 0.15,
        s: Math.random() * 0.25 + 0.05,
      }))
    }

    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      ctx.clearRect(0, 0, rect.width, rect.height)
      stars.forEach((star) => {
        if (!reduce) {
          star.y += star.s
          if (star.y > rect.height) star.y = 0
        }
        ctx.beginPath()
        ctx.fillStyle = `rgba(234,223,200,${star.a})`
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx.fill()
      })
      if (!reduce) frame = window.requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  if (footerHtml) {
    return <Footer />
  }

  return (
    <footer
      className='claude-footer-stage'
      id='footer'
      ref={footerRef}
      onPointerMove={(event) => {
        const footer = footerRef.current
        if (!footer) return
        const rect = footer.getBoundingClientRect()
        footer.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`)
        footer.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`)
      }}
    >
      <canvas className='star-trails' ref={canvasRef} aria-hidden='true' />
      <div className='claude-footer-art-layer' aria-hidden='true'>
        <svg className='orrery' viewBox='0 0 1000 1000'>
          <defs>
            <pattern id='or-hatch' width='5' height='5' patternUnits='userSpaceOnUse' patternTransform='rotate(38)'>
              <line x1='0' y1='0' x2='0' y2='5' stroke='#eadfc8' strokeWidth='0.7' />
            </pattern>
            <pattern id='or-hatch-x' width='6' height='6' patternUnits='userSpaceOnUse' patternTransform='rotate(-52)'>
              <line x1='0' y1='0' x2='0' y2='6' stroke='#eadfc8' strokeWidth='0.55' />
            </pattern>
            <radialGradient id='or-core' cx='50%' cy='50%' r='50%'>
              <stop offset='0%' stopColor='#f0b392' stopOpacity='.95' />
              <stop offset='42%' stopColor='#c96442' stopOpacity='.35' />
              <stop offset='100%' stopColor='#17130f' stopOpacity='0' />
            </radialGradient>
            <radialGradient id='or-glow' cx='50%' cy='50%' r='50%'>
              <stop offset='0%' stopColor='#d97757' stopOpacity='.32' />
              <stop offset='100%' stopColor='#d97757' stopOpacity='0' />
            </radialGradient>
            <path id='or-inscription-path' d='M 178 500 a 322 322 0 1 1 644 0 a 322 322 0 1 1 -644 0' />
          </defs>
          <g opacity='.1'>
            <circle cx='500' cy='500' r='492' fill='url(#or-hatch)' />
            <circle cx='500' cy='500' r='492' fill='url(#or-hatch-x)' />
          </g>
          <circle cx='500' cy='500' r='260' fill='url(#or-glow)' />
          <circle cx='500' cy='500' r='86' fill='url(#or-core)' />
          <g className='or-ring or-spin-slow'>
            <circle className='or-line' cx='500' cy='500' r='488' />
            <circle className='or-thin' cx='500' cy='500' r='482' />
            <circle className='or-line' cx='500' cy='500' r='420' />
            {Array.from({ length: 180 }, (_, i) =>
              tick(482, i % 5 === 0 ? 466 : 474, i * 2, i % 5 === 0 ? 'or-line' : 'or-thin')
            )}
            {[...'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'].map((letter, i) => {
              const deg = i * 15
              const [x, y] = polar(443, deg)
              return (
                <text
                  key={letter}
                  className='or-greek'
                  x={x}
                  y={y}
                  transform={`rotate(${deg} ${x} ${y})`}
                >
                  {letter}
                </text>
              )
            })}
          </g>
          <g className='or-ring or-spin-rev'>
            <circle className='or-line' cx='500' cy='500' r='380' />
            {Array.from({ length: 6 }, (_, i) => tick(352, 380, i * 60 + 15, 'or-line'))}
          </g>
          <circle className='or-thin' cx='500' cy='500' r='344' />
          <circle className='or-thin' cx='500' cy='500' r='302' />
          <text className='or-inscription'>
            <textPath href='#or-inscription-path'>
              PICOAPI · ONE KEY · MANY MODELS · OPENAI COMPATIBLE ·
            </textPath>
          </text>
          <circle className='or-dash' cx='500' cy='500' r='236' />
          <g className='or-orbit'>
            {[
              { letter: 'P', code: 'API', angle: 18 },
              { letter: 'C', code: 'KEY', angle: 148 },
              { letter: 'O', code: 'LOG', angle: 262 },
            ].map((node) => {
              const [x, y] = polar(236, node.angle)
              return (
                <g key={node.code}>
                  <circle className='or-node' cx={x} cy={y} r='11' />
                  <circle cx={x} cy={y} r='3.4' fill='#d97757' />
                  <g className='or-node-label' style={{ transformOrigin: `${x}px ${y}px` }}>
                    <text className='or-node-letter' x={x} y={y - 20}>
                      {node.letter}
                    </text>
                    <text className='or-node-code' x={x} y={y + 30}>
                      {node.code}
                    </text>
                  </g>
                </g>
              )
            })}
          </g>
          <g className='or-pulse'>
            <circle cx='500' cy='264' r='3' fill='#f0b392' />
            <circle cx='500' cy='264' r='8' fill='#d97757' opacity='.25' />
          </g>
          <circle className='or-thin' cx='500' cy='500' r='196' />
          <circle className='or-thin' cx='500' cy='500' r='202' />
          <g className='or-ring or-spin'>
            {Array.from({ length: 144 }, (_, i) => tick(150, i % 2 ? 182 : 194, i * 2.5, 'or-hair'))}
          </g>
          <circle cx='500' cy='500' r='18' fill='#17130f' stroke='#eadfc8' strokeOpacity='.7' />
          <path d='M500 478 L506 494 L522 500 L506 506 L500 522 L494 506 L478 500 L494 494 Z' fill='#f0b392' />
        </svg>
      </div>
      <div className='claude-footer-light' aria-hidden='true' />
      <div className='claude-footer-scrim' aria-hidden='true' />
      <div className='wrap claude-footer-inner'>
        <div className='claude-footer-hero'>
          <p className='claude-footer-plate reveal'>PICOAPI · MODEL GATEWAY</p>
          <h2 className='claude-footer-title reveal' style={fusionDelay('.08s')}>
            {t('One address for the models you already use')}
            <span className='claude-footer-title-soft'>
              {t('Keys, quotas, prices and call records stay in the console.')}
            </span>
          </h2>
          <div className='claude-footer-actions reveal' style={fusionDelay('.16s')}>
            <Link
              className='claude-footer-btn'
              to={props.isAuthenticated ? '/dashboard' : '/sign-up'}
            >
              {props.isAuthenticated ? t('Go to Dashboard') : t('Get Started')}
            </Link>
            <Link className='claude-footer-link' to='/pricing'>
              <span>{t('View Pricing')}</span>
              <span className='claude-footer-arrow' aria-hidden='true'>
                →
              </span>
            </Link>
          </div>
        </div>
        <div className='claude-footer-base reveal' style={fusionDelay('.24s')}>
          <div className='claude-footer-cols'>
            <div className='claude-footer-about'>
              <Link className='claude-footer-brand' to='/'>
                <FusionWordmark />
              </Link>
              <p className='claude-footer-desc'>
                {t(
                  '{{name}} puts GPT, Claude, Gemini and other models behind one API. Keys, quotas, prices and call records stay in the console.',
                  { name: brandName }
                )}
              </p>
            </div>
            <div className='claude-footer-col'>
              <h3 className='claude-footer-col-title'>{t('Product')}</h3>
              <ul className='claude-footer-col-list'>
                <li>
                  <a href='#architecture'>{t('Background and architecture')}</a>
                </li>
                <li>
                  <Link to='/pricing'>{t('Model Square')}</Link>
                </li>
                <li>
                  <a href='#security'>{t('Security')}</a>
                </li>
                <li>
                  <Link to='/dashboard'>{t('Console')}</Link>
                </li>
              </ul>
            </div>
            <div className='claude-footer-col'>
              <h3 className='claude-footer-col-title'>{t('Support')}</h3>
              <ul className='claude-footer-col-list'>
                <li>
                  <a href='#faq'>{t('FAQ')}</a>
                </li>
                <li>
                  <Link to='/docs'>{t('Docs')}</Link>
                </li>
                <li>
                  <Link to='/about'>{t('About')}</Link>
                </li>
              </ul>
            </div>
            <div className='claude-footer-col'>
              <h3 className='claude-footer-col-title'>{t('Contact')}</h3>
              <ul className='claude-footer-col-list'>
                <li>
                  <span className='claude-footer-col-note'>{t('Support')}</span>
                  <a href='mailto:support@picoapi.com'>support@picoapi.com</a>
                </li>
              </ul>
            </div>
            <div className='claude-footer-col'>
              <h3 className='claude-footer-col-title'>{t('Legal')}</h3>
              <ul className='claude-footer-col-list'>
                {status?.user_agreement_enabled ? (
                  <li>
                    <Link to='/user-agreement'>{t('User Agreement')}</Link>
                  </li>
                ) : null}
                {status?.privacy_policy_enabled ? (
                  <li>
                    <Link to='/privacy-policy'>{t('Privacy Policy')}</Link>
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
          <div className='claude-footer-bottom'>
            <span>
              © {year} {brandName}
            </span>
            <a className='claude-footer-top-btn' href='#top'>
              {t('Back to top')} ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
