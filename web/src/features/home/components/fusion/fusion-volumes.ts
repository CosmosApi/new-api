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

export type FusionVolumePalette =
  | 'cream'
  | 'charcoal'
  | 'blue'
  | 'sand'
  | 'forest'
  | 'rust'
  | 'beige'
  | 'tan'

export interface FusionVolume {
  title: string
  subtitle: string
  badge: string
  meta: string
  spine: string
  spineSub: string
  palette: FusionVolumePalette
  body: string
  highlights: readonly string[]
  cover: readonly [string, string]
}

export const FUSION_VOLUME_PALETTE: Record<
  FusionVolumePalette,
  readonly [string, string]
> = {
  cream: ['#efe6cf', '#1d2a4a'],
  charcoal: ['#2a2724', '#f3ead8'],
  blue: ['#2c4d86', '#f4efe4'],
  sand: ['#d9c7a4', '#3b2d1d'],
  forest: ['#2f5a45', '#f3ead8'],
  rust: ['#8d3d2c', '#f7efe4'],
  beige: ['#cbb79a', '#2b241c'],
  tan: ['#b08968', '#f8f1e6'],
}

export const FUSION_VOLUMES: readonly FusionVolume[] = [
  {
    title: 'Pico Router origins',
    subtitle: 'PICO ROUTER GATEWAY / Brand background',
    badge: 'One key · many models',
    meta: 'VOL.01 / Brand background / Built for engineering teams',
    spine: 'ORIGINS',
    spineSub: 'VOL.01',
    palette: 'cream',
    body: 'Pico Router puts GPT, Claude, Gemini and other models behind one API. Teams keep the clients they already use, then manage keys, quotas, prices and call records in the console.',
    highlights: [
      'One address for the models you already use',
      'Change the base URL and keep the client you already use.',
      'Keys, quotas, prices and call records stay in the console.',
    ],
    cover: ['PICO', 'ROUTER'],
  },
  {
    title: 'Published model catalog',
    subtitle: 'PUBLIC CATALOG / What this site lists',
    badge: 'Models and groups from this site',
    meta: 'VOL.02 / Catalog / Public figures only',
    spine: 'CATALOG',
    spineSub: 'VOL.02',
    palette: 'charcoal',
    body: 'The homepage lists the models and pricing groups published by this site. Request volume and uptime stay unpublished until a public status feed exists.',
    highlights: [
      'Published models and pricing groups come from the pricing list',
      'Request volume and uptime are not published on this page.',
      'Open the pricing page for every group',
    ],
    cover: ['MODEL', 'LIST'],
  },
  {
    title: 'Many models, one API',
    subtitle: 'GPT · CLAUDE · GEMINI / Shared entry',
    badge: 'OpenAI-compatible clients',
    meta: 'VOL.03 / Models / One gateway for several providers',
    spine: 'MODELS',
    spineSub: 'VOL.03',
    palette: 'blue',
    body: 'Pico Router keeps GPT, Claude, Gemini and other models behind the same interface. A key can carry an allow list, and a request for another model is refused.',
    highlights: [
      'GPT, Claude, Gemini and other models share one address',
      'Limit which models a key can call',
      'Prices come from this site. Open the pricing page for every group.',
    ],
    cover: ['MANY', 'MODELS'],
  },
  {
    title: 'Keep the client you already use',
    subtitle: 'CLAUDE CODE · CURSOR · SDK / Drop-in setup',
    badge: 'Change the base URL and key',
    meta: 'VOL.04 / Clients / Existing tools stay in place',
    spine: 'CLIENTS',
    spineSub: 'VOL.04',
    palette: 'sand',
    body: 'Claude Code, Cursor, and OpenAI-compatible clients can keep their current setup. Point the base URL at this gateway and use a Pico Router key.',
    highlights: [
      'Claude Code, Cursor, and OpenAI-compatible clients.',
      'Usually you only change the base URL and the API key. Keep the client you already use.',
      'Point your SDK or tool at our address. No other code changes.',
    ],
    cover: ['KEEP', 'CLIENT'],
  },
  {
    title: 'One managed entry',
    subtitle: 'BASE URL / Routing behind one address',
    badge: 'Channels enabled in the console',
    meta: 'VOL.05 / Routing / Requests go to enabled channels',
    spine: 'ROUTING',
    spineSub: 'VOL.05',
    palette: 'forest',
    body: 'Requests enter through one Pico Router address. The gateway checks the key, routes the model, then records usage against the account.',
    highlights: [
      'Key checks, model routing, quota and billing.',
      'Requests go to the channels enabled in the console.',
      'A request fails if no enabled channel can serve that model.',
    ],
    cover: ['ONE', 'ENTRY'],
  },
  {
    title: 'Keys and usage records',
    subtitle: 'QUOTA · EXPIRY · LOGS / Checkable controls',
    badge: 'Revoke a key and the next request is refused',
    meta: 'VOL.06 / Security / Scoped keys and usage logs',
    spine: 'KEY LOGS',
    spineSub: 'VOL.06',
    palette: 'rust',
    body: 'Give each key its own quota, expiry, model list and allowed IPs. Usage logs keep the model, tokens and cost of each call.',
    highlights: [
      'Give each key its own quota, expiry, model list and allowed IPs. Revoke it and the next request is refused.',
      'Usage logs show the model, tokens and cost of a request, so a charge can be checked.',
      'Prompts and replies are forwarded to the provider, not stored.',
    ],
    cover: ['KEYS', 'LOGS'],
  },
  {
    title: 'Quota, groups and billing',
    subtitle: 'USAGE & GROUPS / Charges you can check',
    badge: 'Each key draws from its own account',
    meta: 'VOL.07 / Billing / Prices, groups and usage logs',
    spine: 'BILLING',
    spineSub: 'VOL.07',
    palette: 'beige',
    body: 'Prices come from this site. A group ratio multiplies that model price for keys in that group. Usage logs show the model, tokens and cost of a request.',
    highlights: [
      'Pay for actual usage',
      'Cache reads and writes are priced separately',
      'A group ratio multiplies that model price for keys in that group',
    ],
    cover: ['QUOTA', 'BILL'],
  },
  {
    title: 'Three-minute drop-in setup',
    subtitle: 'DROP-IN BASE URL / Seamless migration',
    badge: 'One-line switch · works with existing SDKs',
    meta: 'VOL.08 / Setup / Developer integration guide',
    spine: 'QUICK START',
    spineSub: 'VOL.08',
    palette: 'tan',
    body: 'Existing TypeScript and Python SDKs, Claude Code, and internal tools can keep their current code. Point the base URL at https://api.picoapi.com/v1 and fill in a Pico Router key.',
    highlights: [
      'Change the base URL and the API key',
      'Point your SDK or tool at our address. No other code changes.',
      'Create an account, create an API key, then change the base URL',
    ],
    cover: ['3-MIN', 'SETUP'],
  },
]
