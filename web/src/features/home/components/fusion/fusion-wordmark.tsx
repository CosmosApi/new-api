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
import { cn } from '@/lib/utils'

interface FusionWordmarkProps {
  className?: string
}

const roundO =
  'M0 51C0 34 12 22 28 22C43 22 54 33 54 49C54 66 42 78 26 78C11 78 0 67 0 51ZM12 47C12 63 18 74 28 74C37 74 42 65 42 53C42 37 36 26 26 26C17 26 12 35 12 47Z'

export function FusionWordmark(props: FusionWordmarkProps) {
  return (
    <svg
      className={cn('pico-fusion-wordmark', props.className)}
      viewBox='-1 -6 536 107'
      fill='currentColor'
      fillRule='evenodd'
      role='img'
      aria-label='Pico Router'
    >
      <g>
        <path d='M0 0H30C50 0 58 9 58 21C58 36 46 45 29 45L23 44V62C23 71 25 72 36 73V76H0V73C9 72 11 71 11 62V14C11 5 9 4 0 3ZM23 4V40C39 44 45 34 45 22C45 9 38 2 23 4Z' />
        <path d='M59 28L76 22H77V64C77 71 78 72 85 73V76H59V73C66 72 66 71 66 64V37Q66 31 59 31Z' />
        <circle cx='71' cy='6.5' r='6.9' />
        <path d='M131 63C127 72 119 78 109 78C94 78 84 67 84 52C84 34 97 22 113 22C124 22 130 27 130 33C130 36 128 39 124 39C117 39 120 26 110 26C102 26 96 34 96 47C96 61 103 71 114 71C120 71 125 68 129 61Z' />
        <path transform='translate(134)' d={roundO} />
      </g>
      <g transform='translate(210)' fill='var(--wordmark-ribbon)'>
        <path d='M0 0H33C51 0 60 7 60 19C60 31 52 37 40 40C61 42 60 70 84 80C99 86 119 84 136 77C123 89 98 94 78 85C54 74 54 43 31 43H23V62C23 71 25 72 34 73V76H0V73C9 72 11 71 11 62V14C11 5 9 4 0 3ZM23 4V39C39 40 47 33 47 21C47 9 41 3 23 4Z' />
        <path d='M33 46C54 50 48 76 76 89C92 96 108 95 126 89C110 100 85 102 67 92C46 80 47 58 33 46Z' />
      </g>
      <path transform='translate(276)' d={roundO} />
      <g transform='translate(336)'>
        <path d='M0 24L18 23V58C18 66 22 71 29 71C34 71 39 68 43 63V36Q43 27 34 27V24L54 23V64Q54 70 62 70V73L45 78H43V68Q33 78 24 78C13 78 7 72 7 60V36Q7 28 0 27Z' />
        <path d='M61 25C70 21 75 15 78 8H81V24H96V29H81V60C81 67 83 71 89 71Q93 71 97 67L99 69Q93 78 83 78C74 78 70 73 70 63V29H61Z' />
        <path d='M145 62L148 64C143 73 135 78 125 78C109 78 99 67 99 51C99 34 111 22 126 22C140 22 148 32 148 46H111C111 61 118 71 131 71Q140 71 145 62ZM111 42L136 41C136 32 131 26 125 26C118 26 113 32 111 42Z' />
        <path d='M151 28L168 22H169V35C174 26 179 22 186 22C191 22 194 25 194 29C194 33 191 36 188 36C183 36 182 31 178 31Q174 31 169 41V63C169 71 171 72 180 73V76H151V73Q158 72 158 65V37Q158 31 151 31Z' />
      </g>
    </svg>
  )
}
