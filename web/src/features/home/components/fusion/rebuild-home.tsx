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
import { Link, useLocation } from '@tanstack/react-router'
import { useEffect } from 'react'

import { PublicFusionFooter } from '@/components/layout/components/public-fusion-footer'
import { usePublicLanguage } from '@/hooks/use-public-language'

import { Ecosystem, Routing } from '../rebuild/catalog'
import { Contact } from '../rebuild/closing'
import { FeatureCarousel } from '../rebuild/feature-carousel'
import { FooterRibbon } from '../rebuild/footer-ribbon'
import { Cost, FAQ, Setup } from '../rebuild/guide'
import { Usage, Permissions } from '../rebuild/operations'

interface RebuildFusionHomeProps {
  isAuthenticated?: boolean
}

function Hero(props: RebuildFusionHomeProps) {
  const zh = usePublicLanguage() === 'zh'
  return (
    <section className='hero' id='cases'>
      <div className='wrap hero-inner'>
        <p className='hero-kicker'>
          <span>Pico Router</span>
          <span>·</span>
          <span>{zh ? '多模型 API 网关' : 'Multi-model API gateway'}</span>
          <span>·</span>
          <span>{zh ? '按项目管理用量' : 'Usage by project'}</span>
        </p>
        <h1 className='hero-heading'>
          {zh ? (
            <>
              让好模型，<span>成为个人和团队的日常</span>
            </>
          ) : (
            'One API for the models your team uses'
          )}
        </h1>
      </div>
      <FeatureCarousel />
      <div className='hero-actions'>
        <Link
          className='hero-console-btn'
          to={props.isAuthenticated ? '/dashboard' : '/sign-in'}
        >
          <svg
            width='14'
            height='14'
            viewBox='0 0 14 14'
            fill='currentColor'
            aria-hidden='true'
          >
            <path d='M3.2 1.8v10.4L12.2 7z' />
          </svg>
          {zh ? '进入控制台' : 'Enter console'}
        </Link>
        <Link className='hero-direct-text' to='/' hash='apply'>
          {zh ? '企业专线接入' : 'Enterprise access'} <span>→</span>
        </Link>
      </div>
    </section>
  )
}

export function RebuildFusionHome(props: RebuildFusionHomeProps) {
  const hash = useLocation({ select: (location) => location.hash })

  // The home content check can finish after the router's initial hash scroll.
  useEffect(() => {
    if (!hash) return
    const frame = requestAnimationFrame(() => {
      document
        .querySelector(`#${CSS.escape(hash)}`)
        ?.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [hash])

  return (
    <>
      <main className='pico-rebuild-home' id='top'>
        <Hero isAuthenticated={props.isAuthenticated} />
        <Ecosystem />
        <Routing />
        <Cost />
        <Usage />
        <Permissions />
        <Setup />
        <FAQ />
        <Contact />
      </main>
      <PublicFusionFooter>
        <FooterRibbon />
      </PublicFusionFooter>
    </>
  )
}
