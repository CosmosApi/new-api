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
import {
  DEFAULT_LOGO,
  DEFAULT_SYSTEM_NAME,
  normalizeSystemName,
} from './constants'

export function applySiteTitleToDom(rawName: unknown, pathname: string) {
  const name = normalizeSystemName(rawName)
  const brand = document.querySelector<HTMLMetaElement>(
    'meta[property="og:site_name"]'
  )?.content
  // The backend and previously cached status can still use the legacy name.
  const isDefault =
    name.toLowerCase() === DEFAULT_SYSTEM_NAME.toLowerCase() ||
    name.replaceAll(' ', '').toLowerCase() ===
      brand?.replaceAll(' ', '').toLowerCase()
  let title = name
  if (brand && isDefault) {
    const homeTitle = document.querySelector<HTMLMetaElement>(
      'meta[property="og:title"]'
    )?.content
    title = pathname === '/' && homeTitle ? homeTitle : brand
  }
  document.title = title
  const meta = document.querySelector<HTMLMetaElement>('meta[name="title"]')
  if (meta) meta.content = title
}

export function applyFaviconToDom(url: string) {
  if (typeof document === 'undefined' || !url) return
  try {
    const icon = url === DEFAULT_LOGO ? '/pico-pr.svg' : url
    const next = new URL(icon, window.location.href).href
    const existing =
      document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')
    if (existing.length === 1 && existing[0].href === next) return
    const link = document.createElement('link')
    link.rel = 'icon'
    link.href = icon
    existing.forEach((l) => l.remove())
    document.head.appendChild(link)
  } catch {
    // Ignore malformed URLs
  }
}
