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
import type { RankingTimeBucket } from '../types'

export function buildRankingTimeAxis(
  orderedPoints: RankingTimeBucket[],
  hourlyBuckets?: RankingTimeBucket[]
) {
  // Keep idle hours on the scale without inventing model usage or vendor shares.
  const labels = new Map(
    (hourlyBuckets ?? orderedPoints).map(({ ts, label }) => [ts, label])
  )
  return {
    domain: [...labels.keys()],
    formatLabel: (ts: string | number) => labels.get(String(ts)) ?? String(ts),
  }
}
