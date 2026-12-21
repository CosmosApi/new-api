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
  FUSION_VOLUME_PALETTE,
  type FusionVolume,
  type FusionVolumePalette,
} from './fusion-volumes'

function CoverArt(props: { palette: FusionVolumePalette; fg: string }) {
  if (props.palette === 'charcoal') {
    return (
      <>
        <rect x='22' y='228' width='18' height='52' fill='#c96442' />
        <rect x='50' y='208' width='18' height='72' fill='#d9c7a4' />
        <rect x='78' y='188' width='18' height='92' fill='#c96442' />
        <rect x='106' y='216' width='18' height='64' fill='#d9c7a4' />
        <rect x='134' y='198' width='18' height='82' fill='#c96442' />
      </>
    )
  }
  if (props.palette === 'blue') {
    return (
      <>
        <rect x='24' y='214' width='180' height='28' rx='3' fill={props.fg} opacity='0.18' />
        <rect x='24' y='250' width='150' height='28' rx='3' fill={props.fg} opacity='0.18' />
        <rect x='24' y='286' width='120' height='28' rx='3' fill={props.fg} opacity='0.18' />
      </>
    )
  }
  if (props.palette === 'sand') {
    return (
      <>
        <rect x='22' y='214' width='184' height='96' rx='6' fill='#1c1a17' />
        <circle cx='38' cy='230' r='4' fill='#c96442' />
        <circle cx='52' cy='230' r='4' fill='#d9c7a4' />
        <rect x='36' y='248' width='92' height='6' fill='#efe6d4' opacity='0.7' />
        <rect x='36' y='264' width='128' height='6' fill='#efe6d4' opacity='0.45' />
      </>
    )
  }
  if (props.palette === 'forest') {
    return (
      <>
        <circle cx='58' cy='250' r='16' fill={props.fg} opacity='0.35' />
        <circle cx='114' cy='226' r='16' fill='#c96442' />
        <circle cx='170' cy='258' r='16' fill={props.fg} opacity='0.35' />
        <path
          d='M74 250 L98 232 M130 232 L154 252'
          stroke={props.fg}
          strokeWidth='2'
          opacity='0.5'
        />
      </>
    )
  }
  if (props.palette === 'rust') {
    return (
      <>
        <path
          d='M114 214 l46 18 v34 c0 28-20 46-46 56-26-10-46-28-46-56 v-34 z'
          fill={props.fg}
          opacity='0.22'
        />
        <path
          d='M114 232 l28 12 v22 c0 16-12 28-28 34-16-6-28-18-28-34 v-22 z'
          fill='#c96442'
          opacity='0.85'
        />
      </>
    )
  }
  if (props.palette === 'beige') {
    return (
      <>
        <rect x='28' y='214' width='172' height='96' fill={props.fg} opacity='0.12' />
        <rect x='44' y='232' width='88' height='8' fill={props.fg} opacity='0.35' />
        <rect x='44' y='250' width='120' height='8' fill={props.fg} opacity='0.25' />
        <rect x='44' y='268' width='72' height='8' fill='#c96442' />
      </>
    )
  }
  if (props.palette === 'tan') {
    return (
      <>
        <rect x='24' y='214' width='180' height='10' fill={props.fg} opacity='0.28' />
        <rect x='24' y='236' width='140' height='10' fill={props.fg} opacity='0.22' />
        <rect x='24' y='258' width='160' height='10' fill={props.fg} opacity='0.22' />
        <rect x='24' y='280' width='96' height='10' fill='#c96442' />
      </>
    )
  }
  return (
    <>
      <circle cx='168' cy='78' r='34' fill='#c96442' />
      <path
        d='M0 214 C48 188, 92 236, 140 208 S196 184, 228 214 L228 338 L0 338 Z'
        fill={props.fg}
        opacity='0.16'
      />
      <path
        d='M22 250 h26 v40 h-26 z M60 232 h20 v58 h-20 z M92 258 h36 v32 h-36 z'
        fill={props.fg}
        opacity='0.28'
      />
    </>
  )
}

export function FusionCover(props: {
  volume: FusionVolume
  badge: string
  meta: string
}) {
  const [bg, fg] = FUSION_VOLUME_PALETTE[props.volume.palette]
  return (
    <svg className='cover-art' viewBox='0 0 228 338' aria-hidden='true'>
      <rect width='228' height='338' fill={bg} />
      <CoverArt palette={props.volume.palette} fg={fg} />
      <text x='18' y='36' fill={fg} fontSize='11' letterSpacing='1.4'>
        {props.meta.split(' / ')[0]}
      </text>
      <text x='18' y='128' fill={fg} fontSize='28'>
        {props.volume.cover[0]}
      </text>
      <text x='18' y='162' fill={fg} fontSize='28'>
        {props.volume.cover[1]}
      </text>
      <text x='18' y='196' fill={fg} fontSize='11'>
        {props.badge}
      </text>
    </svg>
  )
}
