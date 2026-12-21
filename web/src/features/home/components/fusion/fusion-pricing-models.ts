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
export interface FusionPricingModel {
  name: string
  id: string
  discountKey: string
  tags: readonly string[]
  input: readonly [string, string]
  output: readonly [string, string]
  cacheWrite5m: readonly [string, string]
  cacheWrite1h: readonly [string, string]
  cacheRead: readonly [string, string]
  useKey: string
}

export const FUSION_PRICING_MODELS: readonly FusionPricingModel[] = [
  {
    name: 'Claude Fable 5.2',
    id: 'claude-fable-5-2',
    discountKey: 'Half of list price',
    tags: ['1M context', 'Strongest reasoning'],
    input: ['¥53.60', '¥26.80'],
    output: ['¥268.00', '¥134.00'],
    cacheWrite5m: ['¥67.00', '¥33.50'],
    cacheWrite1h: ['¥107.20', '¥53.60'],
    cacheRead: ['¥1.34', '¥0.670'],
    useKey: 'Hardest reasoning, long-running autonomous agents',
  },
  {
    name: 'Claude Opus 5.5',
    id: 'claude-opus-5-5',
    discountKey: '40% of list price',
    tags: ['1M context', 'Adaptive thinking'],
    input: ['¥26.80', '¥10.72'],
    output: ['¥134.00', '¥53.60'],
    cacheWrite5m: ['¥33.50', '¥13.40'],
    cacheWrite1h: ['¥53.60', '¥21.44'],
    cacheRead: ['¥1.34', '¥0.536'],
    useKey: 'Architecture exploration, multi-step tool use',
  },
  {
    name: 'Claude Sonnet 5.5',
    id: 'claude-sonnet-5-5',
    discountKey: '40% of list price',
    tags: ['1M context', 'Balanced speed and capability'],
    input: ['¥13.40', '¥5.36'],
    output: ['¥67.00', '¥26.80'],
    cacheWrite5m: ['¥16.75', '¥6.70'],
    cacheWrite1h: ['¥26.80', '¥10.72'],
    cacheRead: ['¥0.670', '¥0.268'],
    useKey: 'Everyday coding, code review',
  },
]
