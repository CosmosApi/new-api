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
import { memo } from 'react'

import type { surfaces } from './cases'

// Each contour is painted back to front. All eight sculptures share a 500 × 425 viewBox.
export const Sculpture = memo(function Sculpture({
  type,
}: {
  type: (typeof surfaces)[number]
}) {
  if (typeof DOMMatrix === 'undefined') return null
  const colors = {
    jade: [
      '#c9efd4',
      '#80cbb0',
      '#237d6c',
      '#104e48',
      '#267669',
      '#84cbb1',
      '#ccefd7',
      '#edffe9',
    ],
    rust: [
      '#ffe4bd',
      '#ffb476',
      '#dc5527',
      '#812d14',
      '#d45c2e',
      '#ffa873',
      '#ffe1ba',
      '#fff1de',
    ],
    iris: [
      '#d9f5ff',
      '#90bcff',
      '#374f9d',
      '#101d3d',
      '#405090',
      '#91b9f5',
      '#ddf5ff',
      '#effdff',
    ],
    violet: [
      '#f0ddff',
      '#c8a6fd',
      '#9263dd',
      '#6341b2',
      '#875ed9',
      '#c7acff',
      '#e7d9ff',
      '#fcf6ff',
    ],
    cobalt: [
      '#d8efff',
      '#7ac1ff',
      '#2e62eb',
      '#162e87',
      '#2f5bdd',
      '#86c4ff',
      '#c3e9ff',
      '#e5faff',
    ],
    gold: [
      '#fff2c4',
      '#f4c373',
      '#be711d',
      '#763d12',
      '#af591c',
      '#ffbf63',
      '#ffefbc',
      '#fff7da',
    ],
    rose: [
      '#ffe3ee',
      '#f4a7b3',
      '#b65265',
      '#70283e',
      '#a83058',
      '#fd91aa',
      '#ffe5ee',
      '#fff0fa',
    ],
    lake: [
      '#e3fcff',
      '#83dbe5',
      '#167c92',
      '#07465c',
      '#1b7b98',
      '#77cddb',
      '#e5fdff',
      '#eeffff',
    ],
  }[type]
  const gemini = type === 'violet'
  const stops = gemini ? [6, 5, 4, 3] : [0, 1, 2, 3, 4, 5, 6]
  const positions = gemini ? [0, 30, 67, 100] : [0, 16, 30, 47, 65, 87, 100]
  const axis = gemini
    ? { x1: 320, y1: 30, x2: 310, y2: 315 }
    : { x1: 49, y1: 279, x2: 462, y2: 123 }
  const id = `tint-${type}`
  const fan = type === 'iris' || type === 'rust'
  const backAxis = fan
    ? { x1: 150, y1: 82, x2: 244, y2: 316 }
    : { x1: 40, y1: 171, x2: 231, y2: 242 }
  const layers: string[] = []
  // Transform coordinates instead of the gradient, so light falls across the whole stack.
  function contour(path: string, matrix: DOMMatrix) {
    const d = path.replaceAll(/(-?[0-9.]+) (-?[0-9.]+)/g, (_, x, y) => {
      const p = matrix.transformPoint({ x: Number(x), y: Number(y) })
      return `${p.x.toFixed(2)} ${p.y.toFixed(2)}`
    })
    layers.push(d)
  }
  for (let i = 42; i >= 0; --i) {
    const t = i / 42
    const turn = Math.sin(t * Math.PI)
    if (type === 'gold') {
      contour(
        'M310 33Q337 17 364 33L439 89Q460 102 456 128L430 260Q427 280 403 294L335 331Q314 341 293 324L228 282Q206 265 212 239L237 112Q240 93 256 80Z',
        new DOMMatrix()
          .translate(335 - 170 * t, 174 + 38 * t)
          .rotate(48 * turn)
          .scale(1 - 0.19 * turn)
          .translate(-335, -174)
      )
    } else if (type === 'rose') {
      contour(
        'M355 38C428 9 484 85 440 171C510 271 396 330 333 290C247 379 181 279 235 189C165 117 264 15 355 38Z',
        new DOMMatrix()
          .translate(330 - 172 * t, 173 + 44 * t)
          .rotate(-58 * t)
          .scale(1 - 0.14 * turn)
          .translate(-330, -173)
      )
    } else if (type === 'lake') {
      contour(
        'M308 48Q341 8 359 47L461 244Q478 279 438 286L212 338Q168 348 192 299Z',
        new DOMMatrix()
          .translate(330 - 148 * t, 174 + 18 * t)
          .rotate(66 * t)
          .scale(1 - 0.11 * turn)
          .translate(-330, -174)
      )
    } else if (type === 'jade') {
      const x = -200 * t + 3 * Math.sin(t * 3 * Math.PI)
      const y = 40 * t * t
      const top = 27 + 12 * t * t
      contour(
        `M353 ${top} C414 ${top - 4} 458 81 459 135 C461 208 399 315 334 316
          C285 317 242 260 241 204 C239 132 290 ${top + 3} 353 ${top}Z`,
        new DOMMatrix().translate(x, y)
      )
    } else if (type === 'cobalt') {
      contour(
        'M359 32C424 32 465 70 459 136C455 195 418 201 401 232C382 268 373 324 320 322C272 321 239 274 239 214C239 134 292 32 359 32Z',
        new DOMMatrix().translate(-205 * t, 36 * t * t)
      )
    } else if (gemini) {
      contour(
        'M260 50Q357 108 438 49Q378 173 438 285Q323 215 246 374Q229 265 141 263Q292 188 260 50Z',
        new DOMMatrix()
          .translate(320 - 181 * t, 170 + 26 * t * t)
          .rotate(-34 * t)
          .scale(1 - 0.24 * t)
          .translate(-320, -170)
      )
    } else {
      const kimi = type === 'iris'
      const x = 342 - (kimi ? 174 : 163) * t - 26 * turn
      const y = 178 + 24 * t + 16 * turn - 20 * Math.sin(t * 2 * Math.PI)
      const angle = (kimi ? 17 : 23) - (kimi ? 139 : 135) * t
      const rx = kimi ? 18 : 50
      const w = kimi ? 98 : 94
      const h = kimi ? 119 : 115
      contour(
        `M${-w + rx} ${-h} L${w - rx} ${-h} Q${w} ${-h} ${w} ${-h + rx}
        L${w} ${h - rx} Q${w} ${h} ${w - rx} ${h} L${-w + rx} ${h}
        Q${-w} ${h} ${-w} ${h - rx} L${-w} ${-h + rx} Q${-w} ${-h} ${-w + rx} ${-h}Z`,
        new DOMMatrix()
          .translate(x, y)
          .rotate(angle)
          .skewX(6 - 10 * turn)
          .scale(1 - 0.08 * turn, 1 + 0.17 * turn)
      )
    }
  }
  return (
    <svg viewBox='0 0 500 425' aria-hidden='true' className='sculpture'>
      <defs>
        <linearGradient id={id} gradientUnits='userSpaceOnUse' {...axis}>
          {stops.map((color, n) => (
            <stop
              key={color}
              offset={`${positions[n]}%`}
              stopColor={colors[color]}
            />
          ))}
        </linearGradient>
        <linearGradient
          id={`back-${id}`}
          gradientUnits='userSpaceOnUse'
          {...backAxis}
        >
          {[0, 31, 60, 100].map((offset, n) => (
            <stop key={offset} offset={`${offset}%`} stopColor={colors[n]} />
          ))}
        </linearGradient>
        <radialGradient id={`shadow-${type}`}>
          <stop stopColor={colors[3]} stopOpacity={0.4} />
          <stop offset='1' stopColor={colors[3]} stopOpacity='0' />
        </radialGradient>
      </defs>
      <ellipse
        className='cast'
        cx='250'
        cy='383'
        rx='220'
        ry='25'
        fill={`url(#shadow-${type})`}
      />
      <g
        className='stack'
        stroke={colors[7]}
        strokeWidth='1.05'
        strokeLinejoin='round'
      >
        <g fill={`url(#${gemini ? id : `back-${id}`})`}>
          {layers.slice(0, -1).map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g fill={`url(#${id})`}>
          <path d={layers.at(-1)} />
        </g>
      </g>
    </svg>
  )
})
