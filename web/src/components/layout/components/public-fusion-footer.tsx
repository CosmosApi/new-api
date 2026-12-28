import { Link } from '@tanstack/react-router'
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
import { type ReactNode, useRef, useState } from 'react'

import { usePublicLanguage } from '@/hooks/use-public-language'

const email = 'support@picorouter.com'

export function PublicFusionFooter(props: { children?: ReactNode }) {
  const zh = usePublicLanguage() === 'zh'
  const [open, expand] = useState(false)
  const extra = useRef<HTMLElement>(null)
  function toggleDirectory() {
    expand(!open)
    if (!open) {
      requestAnimationFrame(() =>
        extra.current?.scrollIntoView({ block: 'nearest' })
      )
    }
  }
  return (
    <div className='pico-rebuild-home pico-rebuild-footer'>
      <footer className='imprint'>
        <div className='layout'>
          <nav
            className='index-line'
            aria-label={zh ? '常用入口' : 'Quick links'}
          >
            <Link to='/dashboard'>{zh ? '控制台' : 'Dashboard'}</Link>
            <Link to='/pricing'>{zh ? '模型广场' : 'Models'}</Link>
            <Link to='/docs'>{zh ? '开发文档' : 'Docs'}</Link>
            <Link to='/' hash='faq'>
              {zh ? '常见问题' : 'FAQ'}
            </Link>
            <button
              type='button'
              aria-expanded={open}
              aria-controls='directory'
              onClick={toggleDirectory}
            >
              {zh ? '更多入口' : 'More links'}{' '}
              <span aria-hidden='true'>{open ? '−' : '+'}</span>
            </button>
            <a className='to-top' href='#top'>
              {zh ? '回到顶部' : 'Back to top'} ↑
            </a>
          </nav>
          <nav
            id='directory'
            aria-label={zh ? '更多入口' : 'More links'}
            ref={extra}
            hidden={!open}
          >
            <Link to='/' hash='route'>
              {zh ? '请求路径' : 'Routing'}
            </Link>
            <Link to='/' hash='pricing'>
              {zh ? '费用试算' : 'Pricing'}
            </Link>
            <Link to='/' hash='usage'>
              {zh ? '用量分析' : 'Usage'}
            </Link>
            <Link to='/' hash='access'>
              {zh ? '团队管理' : 'Team'}
            </Link>
            <Link to='/' hash='security'>
              {zh ? '访问控制' : 'Access controls'}
            </Link>
            <Link to='/' hash='setup'>
              {zh ? '接入示例' : 'Examples'}
            </Link>
            <Link to='/' hash='apply'>
              {zh ? '企业专线' : 'Enterprise'}
            </Link>
            <Link to='/sign-in'>{zh ? '登录' : 'Sign in'}</Link>
            <Link to='/sign-up'>{zh ? '注册账户' : 'Sign up'}</Link>
            <Link to='/rankings'>{zh ? '排行榜' : 'Rankings'}</Link>
          </nav>
        </div>
        <div className='layout'>
          {props.children}
          <div className='folio'>
            <span>© {new Date().getFullYear()} Pico Router</span>
            <a href={`mailto:${email}`}>{email}</a>
            <Link to='/user-agreement'>{zh ? '用户协议' : 'Terms'}</Link>
            <Link to='/privacy-policy'>{zh ? '隐私政策' : 'Privacy'}</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
