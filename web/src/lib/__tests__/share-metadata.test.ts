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
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, expect, it, vi } from 'vitest'

import { DEFAULT_LOGO } from '../constants'
import { applyFaviconToDom, applySiteTitleToDom } from '../dom-utils'

const html = readFileSync(
  resolve(import.meta.dirname, '../../../index.html'),
  'utf8'
)
const page = new DOMParser().parseFromString(html, 'text/html')

afterEach(() => {
  vi.unstubAllGlobals()
})

it('restores the PR tab icon after switching from a custom logo to the default brand', () => {
  vi.stubGlobal('document', page.cloneNode(true))
  applyFaviconToDom('/team-logo.svg')
  expect(document.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe(
    '/team-logo.svg'
  )

  applyFaviconToDom(DEFAULT_LOGO)
  const icons = document.querySelectorAll('link[rel="icon"]')
  expect(icons).toHaveLength(1)
  expect(icons[0].getAttribute('href')).toBe('/pico-pr.svg')
})

it('provides the Pico Router homepage title to link previews without JavaScript', () => {
  expect(page.title).toBe('Pico Router · 让好模型，成为个人和团队的日常')
  expect(
    page.querySelector('meta[property="og:site_name"]')?.getAttribute('content')
  ).toBe('Pico Router')
  for (const tag of [
    'name="title"',
    'property="og:title"',
    'name="twitter:title"',
  ]) {
    expect(page.querySelector(`meta[${tag}]`)?.getAttribute('content')).toBe(
      page.title
    )
  }
})

it('uses the same gateway and project usage description for all share formats', () => {
  const description = page.querySelector<HTMLMetaElement>(
    'meta[name="description"]'
  )?.content
  expect(description).toContain('多模型 API 网关')
  expect(description).toContain('按项目')
  expect(description).not.toContain('PicoAPI')
  for (const tag of [
    'property="og:description"',
    'name="twitter:description"',
  ]) {
    expect(page.querySelector(`meta[${tag}]`)?.getAttribute('content')).toBe(
      description
    )
  }
})

it.each([undefined, 'PicoAPI', 'picorouter', 'Pico Router'])(
  'preserves the home title after the server supplies %s',
  (name) => {
    vi.stubGlobal('document', page.cloneNode(true))
    applySiteTitleToDom(name, '/docs')
    expect(document.title).toBe('Pico Router')
    applySiteTitleToDom(name, '/')
    expect(document.title).toBe(page.title)
    expect(
      document.querySelector('meta[name="title"]')?.getAttribute('content')
    ).toBe(page.title)
  }
)

it('respects a custom site name and restores the homepage when cached branding is stale', () => {
  vi.stubGlobal('document', page.cloneNode(true))
  applySiteTitleToDom('Team Gateway', '/')
  expect(document.title).toBe('Team Gateway')
  applySiteTitleToDom('PicoAPI', '/')
  expect(document.title).toBe(page.title)
})
