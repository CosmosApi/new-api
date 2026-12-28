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
/**
 * Application-wide constants
 */

// System Configuration Defaults
export const DEFAULT_SYSTEM_NAME = 'PicoAPI'
export const DEFAULT_LOGO = '/pico-mark.svg'

// Public examples point to the same host even in a local preview.
export const PICO_ROUTER_ORIGIN = 'https://picorouter.com'
export const PICO_ROUTER_V1 = `${PICO_ROUTER_ORIGIN}/v1`

const UPSTREAM_DEFAULT_NAMES = new Set([
  'new api',
  'new-api',
  'newapi',
  'one api',
  'one-api',
  'oneapi',
])

/**
 * Normalize backend `system_name` so upstream defaults ("New API", "One API")
 * and blank strings always resolve to PicoAPI across the entire app.
 */
export function normalizeSystemName(name: unknown): string {
  const trimmed = typeof name === 'string' ? name.trim() : ''
  if (!trimmed || UPSTREAM_DEFAULT_NAMES.has(trimmed.toLowerCase())) {
    return DEFAULT_SYSTEM_NAME
  }
  return trimmed
}

// LocalStorage Keys
export const STORAGE_KEYS = {
  SYSTEM_NAME: 'system_name',
  LOGO: 'logo',
  FOOTER_HTML: 'footer_html',
} as const
